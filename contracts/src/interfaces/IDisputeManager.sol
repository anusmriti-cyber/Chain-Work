// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

enum DisputeStatus { NEGOTIATING, ARBITRATING, RESOLVED }

struct Dispute {
    address projectAddress;
    uint256 milestoneId;
    address raisedBy;
    uint256 timestamp;
    DisputeStatus status;
}

interface IDisputeManager {
    function raiseDispute(address projectAddress, uint256 milestoneId, address raisedBy) external;
    function escalateDispute(address projectAddress, uint256 milestoneId) external;
    function resolveDispute(address projectAddress, uint256 milestoneId, address arbiter) external;
}
