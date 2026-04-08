// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpleVault
 * @author Your Name
 * @notice Vault contract that allows depositing, withdrawing, and checking ETH balances.
 * @dev Implements basic access control and emits events on every operation.
 */
contract SimpleVault {
    // -------------------------
    // State Variables
    // -------------------------

    address public owner;
    bool public paused;

    mapping(address => uint256) private balances;

    // -------------------------
    // Events
    // -------------------------


    event Deposited(address indexed user, uint256 amount, uint256 timestamp);
    event Withdrawn(address indexed user, uint256 amount, uint256 timestamp);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event ContractPaused(address indexed by);
    event ContractUnpaused(address indexed by);

    // -------------------------
    // Errors (custom - more gas-efficient than require strings)
    // -------------------------

    error NotOwner();
    error ContractIsPaused();
    error InsufficientBalance(uint256 requested, uint256 available);
    error ZeroAmountNotAllowed();
    error TransferFailed();
    error InvalidAddress();

    // -------------------------
    // Modifiers
    // -------------------------

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier whenNotPaused() {
        if (paused) revert ContractIsPaused();
        _;
    }

    // -------------------------
    // Constructor
    // -------------------------

    constructor() {
        owner = msg.sender;
        paused = false;
    }

    // -------------------------
    // External Functions
    // -------------------------

    /**
     * @notice Deposits ETH into the vault.
     * @dev Amount must be greater than 0. Sender's balance is updated.
     */
    function deposit() external payable whenNotPaused {
        if (msg.value == 0) revert ZeroAmountNotAllowed();

        balances[msg.sender] += msg.value;

        emit Deposited(msg.sender, msg.value, block.timestamp);
    }

    /**
     * @notice Withdraws a specific amount of ETH from the vault.
     * @param amount Amount in wei to withdraw.
     */
    function withdraw(uint256 amount) external whenNotPaused {
        if (amount == 0) revert ZeroAmountNotAllowed();
        if (balances[msg.sender] < amount)
            revert InsufficientBalance(amount, balances[msg.sender]);

        balances[msg.sender] -= amount;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit Withdrawn(msg.sender, amount, block.timestamp);
    }

    /**
     * @notice Withdraws the entire balance of the caller.
     */
    function withdrawAll() external whenNotPaused {
        uint256 amount = balances[msg.sender];
        if (amount == 0) revert InsufficientBalance(0, 0);

        balances[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit Withdrawn(msg.sender, amount, block.timestamp);
    }

    // -------------------------
    // View Functions
    // -------------------------

    /**
     * @notice Returns the balance deposited by the caller.
     */
    function getMyBalance() external view returns (uint256) {
        return balances[msg.sender];
    }

    /**
     * @notice Returns the balance of a specific address.
     * @param user Address to query.
     */
    function getBalance(address user) external view returns (uint256) {
        return balances[user];
    }

    /**
     * @notice Returns the total ETH stored in the contract.
     */
    function getTotalBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // -------------------------
    // Owner Functions
    // -------------------------

    /**
     * @notice Pauses the contract. Only the owner can call this function.
     */
    function pause() external onlyOwner {
        paused = true;
        emit ContractPaused(msg.sender);
    }

    /**
     * @notice Unpauses the contract. Only the owner can call this function.
     */
    function unpause() external onlyOwner {
        paused = false;
        emit ContractUnpaused(msg.sender);
    }

    /**
     * @notice Transfers contract ownership to a new address.
     * @param newOwner New owner address.
     */
    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert InvalidAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    // -------------------------
    // Fallback / Receive
    // -------------------------

    receive() external payable {
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value, block.timestamp);
    }
}
