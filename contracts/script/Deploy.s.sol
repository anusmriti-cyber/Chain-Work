// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {EscrowFactory} from "../src/EscrowFactory.sol";
import {DisputeManager} from "../src/DisputeManager.sol";
import {ReputationNFT} from "../src/ReputationNFT.sol";

contract DeployScript is Script {
    function run() external {
        // Retrieve private key from env or use default local development key
        uint256 deployerPrivateKey = vm.envOr("PRIVATE_KEY", uint256(0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80));
        address deployer = vm.addr(deployerPrivateKey);

        // Retrieve config addresses or default to deployer
        address platformTreasury = vm.envOr("PLATFORM_TREASURY", deployer);
        address arbiter = vm.envOr("ARBITER", deployer);
        address gelato = vm.envOr("GELATO", deployer);

        console.log("Deploying contracts with deployer:", deployer);
        console.log("Treasury address:", platformTreasury);
        console.log("Arbiter address:", arbiter);
        console.log("Gelato address:", gelato);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy DisputeManager
        DisputeManager disputeManager = new DisputeManager();
        console.log("DisputeManager deployed at:", address(disputeManager));

        // 2. Deploy ReputationNFT
        ReputationNFT reputationNFT = new ReputationNFT("ChainWork Reputation", "CWR");
        console.log("ReputationNFT deployed at:", address(reputationNFT));

        // 3. Deploy EscrowFactory
        EscrowFactory factory = new EscrowFactory(
            platformTreasury,
            address(disputeManager),
            address(reputationNFT),
            arbiter,
            gelato
        );
        console.log("EscrowFactory deployed at:", address(factory));

        // 4. Link ReputationNFT to EscrowFactory
        reputationNFT.setFactory(address(factory));
        console.log("ReputationNFT linked to EscrowFactory");

        vm.stopBroadcast();
    }
}
