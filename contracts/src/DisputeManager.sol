// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IDisputeManager, DisputeStatus, Dispute} from "./interfaces/IDisputeManager.sol";

/// @title DisputeManager
/// @notice Tracks and manages disputes across ProjectEscrow contracts
contract DisputeManager is IDisputeManager {
    
    // project => milestoneId => Dispute
    mapping(address => mapping(uint256 => Dispute)) public disputes;
    
    event DisputeRaised(address indexed project, uint256 indexed milestoneId, address raisedBy, uint256 timestamp);
    event DisputeEscalated(address indexed project, uint256 indexed milestoneId);
    event DisputeResolved(address indexed project, uint256 indexed milestoneId, address arbiter);

    /// @notice Records a new dispute raised in a project escrow
    /// @param projectAddress Address of the project escrow
    /// @param milestoneId ID of the milestone in dispute
    /// @param raisedBy Address of the party raising the dispute
    function raiseDispute(address projectAddress, uint256 milestoneId, address raisedBy) external override {
        Dispute storage d = disputes[projectAddress][milestoneId];
        require(d.timestamp == 0 || d.status == DisputeStatus.RESOLVED, "Dispute already active");
        
        disputes[projectAddress][milestoneId] = Dispute({
            projectAddress: projectAddress,
            milestoneId: milestoneId,
            raisedBy: raisedBy,
            timestamp: block.timestamp,
            status: DisputeStatus.NEGOTIATING
        });

        emit DisputeRaised(projectAddress, milestoneId, raisedBy, block.timestamp);
    }

    /// @notice Escalates a dispute to arbitration after the 48-hour negotiation window
    /// @param projectAddress Address of the project escrow
    /// @param milestoneId ID of the milestone in dispute
    function escalateDispute(address projectAddress, uint256 milestoneId) external override {
        Dispute storage d = disputes[projectAddress][milestoneId];
        require(d.timestamp != 0, "No dispute");
        require(d.status == DisputeStatus.NEGOTIATING, "Not in negotiating state");
        require(block.timestamp >= d.timestamp + 48 hours, "48-hour window not passed");

        d.status = DisputeStatus.ARBITRATING;
        emit DisputeEscalated(projectAddress, milestoneId);
    }

    /// @notice Marks a dispute as resolved by an arbiter
    /// @param projectAddress Address of the project escrow
    /// @param milestoneId ID of the milestone in dispute
    /// @param arbiter Address of the arbiter resolving the dispute
    function resolveDispute(address projectAddress, uint256 milestoneId, address arbiter) external override {
        Dispute storage d = disputes[projectAddress][milestoneId];
        require(d.timestamp != 0, "No dispute");
        require(d.status != DisputeStatus.RESOLVED, "Already resolved");
        
        d.status = DisputeStatus.RESOLVED;
        emit DisputeResolved(projectAddress, milestoneId, arbiter);
    }
}
