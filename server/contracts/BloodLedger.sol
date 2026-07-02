// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BloodLedger
 * @dev Secure hash-anchoring contract for the BloodFinder emergency network.
 * Allows storing cryptographically computed hashes of records (donations and requests) on-chain
 * via transaction inputs and event logs.
 */
contract BloodLedger {
    address public owner;

    event HashAnchored(
        string storedHash,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can execute this action");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Anchors a record hash on the blockchain.
     * @param storedHash The hex-encoded SHA-256 hash representing the canonical JSON state.
     */
    function anchorHash(string memory storedHash) public onlyOwner {
        require(bytes(storedHash).length > 0, "Hash cannot be empty");
        emit HashAnchored(storedHash, block.timestamp);
    }
}
