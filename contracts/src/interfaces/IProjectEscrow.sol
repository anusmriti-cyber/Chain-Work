// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

enum ProjectStatus { CREATED, ACTIVE, COMPLETED, CANCELLED }
enum MilestoneStatus { PENDING, SUBMITTED, REVISION_REQUESTED, APPROVED, AUTO_APPROVED, DISPUTED }

struct Milestone {
    uint256 id;
    uint256 percentage;
    uint256 amount;
    MilestoneStatus status;
    string submissionHash;
    uint256 submissionTimestamp;
    uint256 reviewDeadline;
    uint256 updateCount;
}

interface IProjectEscrow {
    function acceptProject() external;
    function submitMilestone(uint256 id, string calldata ipfsHash) external payable;
    function approveMilestone(uint256 id) external;
    function requestRevision(uint256 id, string calldata feedbackHash) external;
    function autoRelease(uint256 id) external;
    function triggerAbandonment() external;
    function raiseDispute(uint256 id, string calldata reasonHash) external;
    function resolveDispute(uint256 id, uint256 freelancerShare, uint256 clientShare) external;
    function mutualSettle(uint256 id, uint256 freelancerShare, uint256 clientShare) external;
}
