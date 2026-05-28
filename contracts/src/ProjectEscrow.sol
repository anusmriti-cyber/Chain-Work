// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {IProjectEscrow, ProjectStatus, MilestoneStatus, Milestone} from "./interfaces/IProjectEscrow.sol";
import {IDisputeManager} from "./interfaces/IDisputeManager.sol";
import {IReputationNFT} from "./interfaces/IReputationNFT.sol";

/// @title ProjectEscrow
/// @notice Manages escrow funds and milestones for a specific project
contract ProjectEscrow is IProjectEscrow, ReentrancyGuard {
    using SafeERC20 for IERC20;

    address public client;
    address public freelancer;
    address public token; // address(0) means ETH
    uint256 public totalAmount;
    string public ipfsBriefHash;
    uint256 public reviewWindow;
    address public arbiter;
    address public platformTreasury;
    
    IDisputeManager public disputeManager;
    IReputationNFT public reputationNFT;
    address public gelato;
    uint256 public platformFee; // e.g., 150 = 1.5%
    
    ProjectStatus public status;
    mapping(uint256 => Milestone) public milestones;
    uint256 public totalMilestones;
    uint256 public approvedMilestones;

    // Mutually settle proposals
    mapping(uint256 => address) public settlementProposer;
    mapping(uint256 => uint256) public proposedFreelancerShare;
    mapping(uint256 => uint256) public proposedClientShare;

    modifier onlyClient() {
        require(msg.sender == client, "Only client");
        _;
    }

    modifier onlyFreelancer() {
        require(msg.sender == freelancer, "Only freelancer");
        _;
    }

    modifier onlyArbiter() {
        require(msg.sender == arbiter, "Only arbiter");
        _;
    }

    modifier onlyGelato() {
        require(msg.sender == gelato, "Only Gelato");
        _;
    }

    event ProjectAccepted(address freelancer);
    event MilestoneSubmitted(uint256 id, string ipfsHash);
    event MilestoneApproved(uint256 id);
    event RevisionRequested(uint256 id, string feedbackHash);
    event AutoReleased(uint256 id);
    event AbandonmentTriggered(uint256 refundedAmount);
    event DisputeRaised(uint256 id, string reasonHash, address by);
    event DisputeResolved(uint256 id, uint256 freelancerShare, uint256 clientShare);
    event MutualSettled(uint256 id, uint256 freelancerShare, uint256 clientShare);

    /// @notice Constructor for setting up the escrow
    /// @param _client Address of the client
    /// @param _milestonePercentages Array of percentages for each milestone
    /// @param _token Token address (0x0 for ETH)
    /// @param _totalAmount Total amount of the project
    /// @param _ipfsBriefHash IPFS hash of the project brief
    /// @param _reviewWindow Time in seconds for the client to review a submission
    /// @param _arbiter Address of the arbiter
    /// @param _platformTreasury Address of the platform treasury
    /// @param _disputeManager Address of the dispute manager contract
    /// @param _reputationNFT Address of the reputation NFT contract
    /// @param _gelato Address of the Gelato network for automation
    /// @param _platformFee Platform fee in basis points
    constructor(
        address _client,
        uint256[] memory _milestonePercentages,
        address _token,
        uint256 _totalAmount,
        string memory _ipfsBriefHash,
        uint256 _reviewWindow,
        address _arbiter,
        address _platformTreasury,
        address _disputeManager,
        address _reputationNFT,
        address _gelato,
        uint256 _platformFee
    ) payable {
        client = _client;
        token = _token;
        totalAmount = _totalAmount;
        ipfsBriefHash = _ipfsBriefHash;
        reviewWindow = _reviewWindow;
        arbiter = _arbiter;
        platformTreasury = _platformTreasury;
        disputeManager = IDisputeManager(_disputeManager);
        reputationNFT = IReputationNFT(_reputationNFT);
        gelato = _gelato;
        platformFee = _platformFee;
        
        status = ProjectStatus.CREATED;
        totalMilestones = _milestonePercentages.length;

        for (uint256 i = 0; i < totalMilestones; i++) {
            uint256 milestoneAmount = (_totalAmount * _milestonePercentages[i]) / 10000;
            milestones[i] = Milestone({
                id: i,
                percentage: _milestonePercentages[i],
                amount: milestoneAmount,
                status: MilestoneStatus.PENDING,
                submissionHash: "",
                submissionTimestamp: 0,
                reviewDeadline: 0,
                updateCount: 0
            });
        }
    }

    /// @notice Fallback to accept ETH
    receive() external payable {}

    /// @notice Freelancer accepts the project and locks themselves in
    function acceptProject() external override {
        require(status == ProjectStatus.CREATED, "Not in CREATED state");
        require(freelancer == address(0), "Freelancer already set");
        freelancer = msg.sender;
        status = ProjectStatus.ACTIVE;
        emit ProjectAccepted(freelancer);
    }

    /// @notice Freelancer submits work for a milestone
    /// @param id Milestone ID
    /// @param ipfsHash IPFS hash of the submission
    function submitMilestone(uint256 id, string calldata ipfsHash) external payable override onlyFreelancer {
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.PENDING || m.status == MilestoneStatus.REVISION_REQUESTED, "Invalid milestone state");
        
        if (m.updateCount > 5) {
            require(msg.value >= 0.001 ether, "Requires 0.001 ETH fee after 5 updates");
            (bool success, ) = platformTreasury.call{value: msg.value}("");
            require(success, "Fee transfer failed");
        }

        m.status = MilestoneStatus.SUBMITTED;
        m.submissionHash = ipfsHash;
        m.submissionTimestamp = block.timestamp;
        m.reviewDeadline = block.timestamp + reviewWindow;

        emit MilestoneSubmitted(id, ipfsHash);
    }

    /// @notice Client approves a milestone, releasing funds
    /// @param id Milestone ID
    function approveMilestone(uint256 id) external override onlyClient nonReentrant {
        _approveMilestone(id);
    }

    function _approveMilestone(uint256 id) internal {
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.SUBMITTED || m.status == MilestoneStatus.DISPUTED, "Invalid state to approve");
        m.status = MilestoneStatus.APPROVED;
        approvedMilestones++;

        _releaseFunds(m.amount);
        emit MilestoneApproved(id);

        if (approvedMilestones == totalMilestones) {
            status = ProjectStatus.COMPLETED;
            if (address(reputationNFT) != address(0)) {
                reputationNFT.mint(freelancer);
            }
        }
    }

    /// @notice Client requests a revision for a submitted milestone
    /// @param id Milestone ID
    /// @param feedbackHash IPFS hash of the feedback
    function requestRevision(uint256 id, string calldata feedbackHash) external override onlyClient {
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.SUBMITTED, "Not submitted");
        m.status = MilestoneStatus.REVISION_REQUESTED;
        m.updateCount++;
        emit RevisionRequested(id, feedbackHash);
    }

    /// @notice Gelato auto-releases funds if client fails to review in time
    /// @param id Milestone ID
    function autoRelease(uint256 id) external override onlyGelato nonReentrant {
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.SUBMITTED, "Not submitted");
        require(block.timestamp > m.reviewDeadline, "Review period not over");
        
        m.status = MilestoneStatus.AUTO_APPROVED;
        approvedMilestones++;

        _releaseFunds(m.amount);
        emit AutoReleased(id);

        if (approvedMilestones == totalMilestones) {
            status = ProjectStatus.COMPLETED;
            if (address(reputationNFT) != address(0)) {
                reputationNFT.mint(freelancer);
            }
        }
    }

    /// @notice Gelato triggers abandonment if project is inactive
    function triggerAbandonment() external override onlyGelato nonReentrant {
        require(status == ProjectStatus.ACTIVE || status == ProjectStatus.CREATED, "Not active/created");
        
        uint256 remaining = 0;
        for(uint256 i = 0; i < totalMilestones; i++) {
            if(milestones[i].status == MilestoneStatus.PENDING || milestones[i].status == MilestoneStatus.REVISION_REQUESTED) {
                remaining += milestones[i].amount;
            }
        }
        require(remaining > 0, "No remaining funds");
        
        status = ProjectStatus.CANCELLED;
        _transferOut(client, remaining);
        
        emit AbandonmentTriggered(remaining);
    }

    /// @notice Raises a dispute for a milestone
    /// @param id Milestone ID
    /// @param reasonHash IPFS hash explaining the dispute
    function raiseDispute(uint256 id, string calldata reasonHash) external override {
        require(msg.sender == client || msg.sender == freelancer, "Not authorized");
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.SUBMITTED || m.status == MilestoneStatus.REVISION_REQUESTED, "Invalid state");
        
        m.status = MilestoneStatus.DISPUTED;
        disputeManager.raiseDispute(address(this), id, msg.sender);
        
        emit DisputeRaised(id, reasonHash, msg.sender);
    }

    /// @notice Arbiter resolves a dispute and splits funds
    /// @param id Milestone ID
    /// @param freelancerShare Amount awarded to freelancer
    /// @param clientShare Amount awarded to client
    function resolveDispute(uint256 id, uint256 freelancerShare, uint256 clientShare) external override onlyArbiter nonReentrant {
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.DISPUTED, "Not disputed");
        require(freelancerShare + clientShare == m.amount, "Shares must equal amount");

        // 5% arbitration fee
        uint256 arbFee = (m.amount * 500) / 10000;
        
        m.status = MilestoneStatus.APPROVED;
        disputeManager.resolveDispute(address(this), id, arbiter);
        
        uint256 finalFreelancerShare = freelancerShare;
        uint256 finalClientShare = clientShare;

        // Charge losing party
        if (freelancerShare > clientShare) {
            finalClientShare = finalClientShare >= arbFee ? finalClientShare - arbFee : 0;
        } else {
            finalFreelancerShare = finalFreelancerShare >= arbFee ? finalFreelancerShare - arbFee : 0;
        }
        
        _transferOut(platformTreasury, arbFee);
        _transferOut(freelancer, finalFreelancerShare);
        _transferOut(client, finalClientShare);

        emit DisputeResolved(id, finalFreelancerShare, finalClientShare);
    }

    /// @notice Mutually settle a dispute between client and freelancer without arbiter
    /// @param id Milestone ID
    /// @param freelancerShare Amount awarded to freelancer
    /// @param clientShare Amount awarded to client
    function mutualSettle(uint256 id, uint256 freelancerShare, uint256 clientShare) external override nonReentrant {
        require(msg.sender == client || msg.sender == freelancer, "Not authorized");
        Milestone storage m = milestones[id];
        require(m.status == MilestoneStatus.DISPUTED || m.status == MilestoneStatus.SUBMITTED, "Invalid state");
        require(freelancerShare + clientShare == m.amount, "Invalid shares");

        if (settlementProposer[id] == address(0)) {
            settlementProposer[id] = msg.sender;
            proposedFreelancerShare[id] = freelancerShare;
            proposedClientShare[id] = clientShare;
        } else {
            require(settlementProposer[id] != msg.sender, "Already proposed by you");
            require(proposedFreelancerShare[id] == freelancerShare && proposedClientShare[id] == clientShare, "Shares mismatch");

            m.status = MilestoneStatus.APPROVED;
            
            _transferOut(freelancer, freelancerShare);
            _transferOut(client, clientShare);

            emit MutualSettled(id, freelancerShare, clientShare);
        }
    }

    /// @notice Internal function to release funds to freelancer minus platform fee
    function _releaseFunds(uint256 amount) internal {
        uint256 fee = (amount * platformFee) / 10000;
        uint256 payout = amount - fee;
        _transferOut(platformTreasury, fee);
        _transferOut(freelancer, payout);
    }

    /// @notice Internal function to safely transfer ETH or tokens
    function _transferOut(address to, uint256 amount) internal {
        if (amount == 0) return;
        if (token == address(0)) {
            (bool success, ) = to.call{value: amount}("");
            require(success, "ETH transfer failed");
        } else {
            IERC20(token).safeTransfer(to, amount);
        }
    }
}
