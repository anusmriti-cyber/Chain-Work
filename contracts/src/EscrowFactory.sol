// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ProjectEscrow} from "./ProjectEscrow.sol";

/// @title EscrowFactory
/// @notice Factory contract to deploy and manage ProjectEscrow contracts
contract EscrowFactory is Ownable {
    using SafeERC20 for IERC20;

    address public platformTreasury;
    uint256 public platformFee = 150; // Default 1.5% (150 basis points)
    address public disputeManager;
    address public reputationNFT;
    address public arbiter;
    address public gelato;

    mapping(uint256 => address) public projectEscrows;
    mapping(address => bool) public isEscrow;

    event ProjectCreated(uint256 indexed projectId, address indexed client, address escrowAddress, string ipfsHash, uint256 amount);
    event TreasuryUpdated(address newTreasury);
    event FeeUpdated(uint256 newFee);

    /// @notice Constructor for the factory
    /// @param _platformTreasury Address for collecting fees
    /// @param _disputeManager Address of the dispute manager
    /// @param _reputationNFT Address of the reputation NFT
    /// @param _arbiter Address of the arbiter for resolving disputes
    /// @param _gelato Address of the Gelato network for automation
    constructor(
        address _platformTreasury,
        address _disputeManager,
        address _reputationNFT,
        address _arbiter,
        address _gelato
    ) Ownable(msg.sender) {
        platformTreasury = _platformTreasury;
        disputeManager = _disputeManager;
        reputationNFT = _reputationNFT;
        arbiter = _arbiter;
        gelato = _gelato;
    }

    /// @notice Updates the platform treasury address
    /// @param _treasury New treasury address
    function setPlatformTreasury(address _treasury) external onlyOwner {
        require(_treasury != address(0), "Invalid address");
        platformTreasury = _treasury;
        emit TreasuryUpdated(_treasury);
    }

    /// @notice Updates the platform fee
    /// @param _fee New fee in basis points (max 1000 = 10%)
    function setPlatformFee(uint256 _fee) external onlyOwner {
        require(_fee <= 1000, "Fee too high"); // max 10%
        platformFee = _fee;
        emit FeeUpdated(_fee);
    }

    /// @notice Deploys a new ProjectEscrow contract
    /// @param projectId Unique project identifier
    /// @param token Token address (0x0 for ETH)
    /// @param amount Total amount to be escrowed
    /// @param ipfsHash IPFS hash of the project brief
    /// @param milestonePercentages Array of milestone percentages (sum must be 10000)
    /// @param reviewWindow Time in seconds for client review
    function createProject(
        uint256 projectId,
        address token,
        uint256 amount,
        string calldata ipfsHash,
        uint256[] calldata milestonePercentages,
        uint256 reviewWindow
    ) external payable {
        require(projectEscrows[projectId] == address(0), "Project already exists");
        require(milestonePercentages.length > 0, "No milestones");

        uint256 totalPercentage = 0;
        for (uint256 i = 0; i < milestonePercentages.length; i++) {
            totalPercentage += milestonePercentages[i];
        }
        require(totalPercentage == 10000, "Percentages must add up to 10000 (100%)");

        if (token == address(0)) {
            require(msg.value == amount, "Incorrect ETH amount sent");
        } else {
            require(msg.value == 0, "Do not send ETH for token project");
        }

        ProjectEscrow newEscrow = new ProjectEscrow{value: msg.value}(
            msg.sender,
            milestonePercentages,
            token,
            amount,
            ipfsHash,
            reviewWindow,
            arbiter,
            platformTreasury,
            disputeManager,
            reputationNFT,
            gelato,
            platformFee
        );
        
        projectEscrows[projectId] = address(newEscrow);
        isEscrow[address(newEscrow)] = true;

        if (token != address(0)) {
            IERC20(token).safeTransferFrom(msg.sender, address(newEscrow), amount);
        }

        emit ProjectCreated(projectId, msg.sender, address(newEscrow), ipfsHash, amount);
    }
}
