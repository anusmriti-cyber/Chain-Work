// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IReputationNFT} from "./interfaces/IReputationNFT.sol";
import {EscrowFactory} from "./EscrowFactory.sol";

/// @title ReputationNFT
/// @notice A simple ERC721 token representing freelancer reputation
contract ReputationNFT is ERC721, Ownable, IReputationNFT {
    uint256 private _nextTokenId;
    address public factory;

    modifier onlyMinter() {
        require(
            msg.sender == factory || 
            (factory != address(0) && EscrowFactory(factory).isEscrow(msg.sender)), 
            "Not a minter"
        );
        _;
    }

    constructor(string memory name, string memory symbol) ERC721(name, symbol) Ownable(msg.sender) {}

    /// @notice Sets the EscrowFactory address allowed to authorize minters
    /// @param _factory Address of the EscrowFactory
    function setFactory(address _factory) external onlyOwner {
        factory = _factory;
    }

    /// @notice Mints a reputation NFT to a freelancer
    /// @param to Freelancer address
    function mint(address to) external override onlyMinter {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
    }
}
