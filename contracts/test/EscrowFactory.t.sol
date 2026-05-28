// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console} from "forge-std/Test.sol";
import {EscrowFactory} from "../src/EscrowFactory.sol";
import {ProjectEscrow} from "../src/ProjectEscrow.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockERC20 is ERC20 {
    constructor() ERC20("Mock USDC", "USDC") {}
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}

contract EscrowFactoryTest is Test {
    EscrowFactory factory;
    MockERC20 usdc;

    address owner = address(this);
    address treasury = address(0x111);
    address disputeManager = address(0x222);
    address reputationNFT = address(0x333);
    address arbiter = address(0x444);
    address gelato = address(0x555);
    address client = address(0x666);

    function setUp() public {
        factory = new EscrowFactory(treasury, disputeManager, reputationNFT, arbiter, gelato);
        usdc = new MockERC20();
    }

    function testSetPlatformTreasury() public {
        factory.setPlatformTreasury(address(0x999));
        assertEq(factory.platformTreasury(), address(0x999));
    }

    function testSetPlatformFee() public {
        factory.setPlatformFee(200); // 2%
        assertEq(factory.platformFee(), 200);
    }

    function testCreateProjectETH() public {
        uint256[] memory percentages = new uint256[](2);
        percentages[0] = 5000;
        percentages[1] = 5000;
        
        vm.deal(client, 1 ether);
        vm.prank(client);
        factory.createProject{value: 1 ether}(
            1, address(0), 1 ether, "ipfsHash", percentages, 7 days
        );
        
        address escrow = factory.projectEscrows(1);
        assertTrue(escrow != address(0));
        assertEq(escrow.balance, 1 ether);
    }

    function testCreateProjectERC20() public {
        uint256[] memory percentages = new uint256[](1);
        percentages[0] = 10000;
        
        usdc.mint(client, 1000e6);
        vm.startPrank(client);
        usdc.approve(address(factory), 1000e6);
        factory.createProject(
            2, address(usdc), 1000e6, "ipfsHash", percentages, 7 days
        );
        vm.stopPrank();

        address escrow = factory.projectEscrows(2);
        assertTrue(escrow != address(0));
        assertEq(usdc.balanceOf(escrow), 1000e6);
    }
}
