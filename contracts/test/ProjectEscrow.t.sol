// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {ProjectEscrow} from "../src/ProjectEscrow.sol";
import {DisputeManager} from "../src/DisputeManager.sol";
import {IProjectEscrow, MilestoneStatus, ProjectStatus} from "../src/interfaces/IProjectEscrow.sol";

contract MockNFT {
    function mint(address to) external {}
}

contract ProjectEscrowTest is Test {
    ProjectEscrow escrow;
    DisputeManager disputeManager;
    MockNFT nft;

    address client = address(0x111);
    address freelancer = address(0x222);
    address arbiter = address(0x333);
    address treasury = address(0x444);
    address gelato = address(0x555);

    function setUp() public {
        disputeManager = new DisputeManager();
        nft = new MockNFT();
        
        uint256[] memory percentages = new uint256[](2);
        percentages[0] = 4000; // 40%
        percentages[1] = 6000; // 60%

        vm.deal(client, 1 ether);
        vm.prank(client);
        escrow = new ProjectEscrow{value: 1 ether}(
            client,
            percentages,
            address(0), // ETH
            1 ether,
            "ipfsHash",
            7 days,
            arbiter,
            treasury,
            address(disputeManager),
            address(nft),
            gelato,
            150 // 1.5% fee
        );
    }

    function testAcceptProject() public {
        vm.prank(freelancer);
        escrow.acceptProject();
        assertEq(uint256(escrow.status()), uint256(ProjectStatus.ACTIVE));
        assertEq(escrow.freelancer(), freelancer);
    }

    function testSubmitMilestone() public {
        testAcceptProject();
        
        vm.prank(freelancer);
        escrow.submitMilestone(0, "hash1");
        
        (,,,, string memory hash, , ,) = escrow.milestones(0);
        assertEq(hash, "hash1");
    }

    function testSubmitMilestoneFee() public {
        testSubmitMilestone();

        for (uint i = 0; i < 5; i++) {
            vm.prank(client);
            escrow.requestRevision(0, "feedback");
            
            vm.prank(freelancer);
            escrow.submitMilestone(0, "hash_revision");
        }
        
        vm.prank(client);
        escrow.requestRevision(0, "feedback_6");

        vm.deal(freelancer, 1 ether);
        vm.prank(freelancer);
        escrow.submitMilestone{value: 0.001 ether}(0, "hash_paid");

        assertEq(treasury.balance, 0.001 ether);
    }

    function testApproveMilestone() public {
        testSubmitMilestone();
        
        vm.prank(client);
        escrow.approveMilestone(0);
        
        // 40% of 1 ether is 0.4 ether
        // 1.5% fee on 0.4 ether is 0.006 ether
        // Freelancer gets 0.394 ether
        assertEq(freelancer.balance, 0.394 ether);
        assertEq(treasury.balance, 0.006 ether);
    }

    function testRequestRevision() public {
        testSubmitMilestone();
        
        vm.prank(client);
        escrow.requestRevision(0, "feedback");
        
        (,,,,,,, uint256 updateCount) = escrow.milestones(0);
        assertEq(updateCount, 1);
    }

    function testRaiseDispute() public {
        testSubmitMilestone();
        
        vm.prank(client);
        escrow.raiseDispute(0, "reason");
        
        (,,, MilestoneStatus status,,,,) = escrow.milestones(0);
        assertEq(uint256(status), uint256(MilestoneStatus.DISPUTED));
    }
    
    function testResolveDispute() public {
        testRaiseDispute();
        
        // 0.4 ether total. Arbitrator splits: 0.3 to freelancer, 0.1 to client.
        // arb fee = 5% of 0.4 = 0.02 ether
        // freelancer got more, so client gets charged or freelancer?
        // My logic: if freelancer > client, finalClientShare -= arbFee (0.1 - 0.02 = 0.08)
        vm.prank(arbiter);
        escrow.resolveDispute(0, 0.3 ether, 0.1 ether);
        
        assertEq(treasury.balance, 0.02 ether); // arb fee sent to treasury
        assertEq(freelancer.balance, 0.3 ether); 
        assertEq(client.balance, 0.08 ether);
    }

    function testMutualSettle() public {
        testRaiseDispute();

        vm.prank(client);
        escrow.mutualSettle(0, 0.2 ether, 0.2 ether);

        vm.prank(freelancer);
        escrow.mutualSettle(0, 0.2 ether, 0.2 ether);

        assertEq(freelancer.balance, 0.2 ether);
        assertEq(client.balance, 0.2 ether);
    }

    function testTriggerAbandonment() public {
        testAcceptProject();
        
        vm.prank(gelato);
        escrow.triggerAbandonment();
        
        assertEq(client.balance, 1 ether); // fully refunded
        assertEq(uint256(escrow.status()), uint256(ProjectStatus.CANCELLED));
    }

    function testAutoRelease() public {
        testSubmitMilestone();

        // Warp time past the 7 days review window
        vm.warp(block.timestamp + 8 days);

        vm.prank(gelato);
        escrow.autoRelease(0);

        // Should pay out just like approve
        assertEq(freelancer.balance, 0.394 ether);
        assertEq(treasury.balance, 0.006 ether);
    }
}
