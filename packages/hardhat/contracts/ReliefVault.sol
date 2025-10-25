// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "hardhat/console.sol";

/**
 * @title ReliefVault
 * @dev Trustless disaster relief fund with time-locks and whitelisting
 * @notice Ensures transparent, accountable fund disbursement to verified recipients
 * @author WnCC IIT Bombay Hackathon Team
 */
contract ReliefVault {
    // ============ State Variables ============
    
    address public admin;                           // Admin who manages whitelist
    uint256 public vestingStartTime;                // Timestamp when funds unlock
    uint256 public totalDeposited;                  // Total ETH ever deposited
    bool public emergencyLocked;                    // Manual emergency lock override
    mapping(address => bool) public whitelisted;    // Approved recipients
    mapping(address => uint256) public withdrawn;   // Tracking per recipient
    
    // ============ Events (for transparency) ============
    
    event FundsDeposited(address indexed donor, uint256 amount, uint256 timestamp);
    event RecipientAdded(address indexed recipient, uint256 timestamp);
    event RecipientRemoved(address indexed recipient, uint256 timestamp);
    event TrancheReleased(address indexed recipient, uint256 amount, uint256 timestamp);
    event VestingTimeUpdated(uint256 newVestingTime, uint256 timestamp);
    event EmergencyLockToggled(bool locked, uint256 timestamp);
    
    // ============ Modifiers ============
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier afterVesting() {
        require(block.timestamp >= vestingStartTime, "Time lock still active");
        require(!emergencyLocked, "Vault is emergency locked");
        _;
    }
    
    modifier onlyWhitelisted(address _recipient) {
        require(whitelisted[_recipient], "Recipient not whitelisted");
        _;
    }
    
    // ============ Constructor ============
    
    /**
     * @param _delayInSeconds Time delay before funds can be withdrawn
     * @dev Example: 3600 = 1 hour, 86400 = 1 day, 604800 = 1 week
     */
    constructor(uint256 _delayInSeconds) {
        admin = msg.sender;
        vestingStartTime = block.timestamp + _delayInSeconds;
        console.log("ReliefVault deployed by:", msg.sender);
        console.log("Vesting unlock time:", vestingStartTime);
    }
    
    // ============ Core Functions ============
    
    /**
     * @notice Anyone can donate ETH to the vault
     * @dev Emits FundsDeposited event for full transparency
     */
    function deposit() public payable {
        require(msg.value > 0, "Deposit amount must be greater than zero");
        totalDeposited += msg.value;
        console.log("Donation received:", msg.value, "wei from", msg.sender);
        emit FundsDeposited(msg.sender, msg.value, block.timestamp);
    }
    
    /**
     * @notice Admin adds verified recipient (hospital, relief agency, etc.)
     * @param _recipient Address to whitelist
     */
    function addRecipient(address _recipient) public onlyAdmin {
        require(_recipient != address(0), "Invalid recipient address");
        require(!whitelisted[_recipient], "Recipient already whitelisted");
        whitelisted[_recipient] = true;
        console.log("Recipient whitelisted:", _recipient);
        emit RecipientAdded(_recipient, block.timestamp);
    }
    
    /**
     * @notice Admin removes recipient from whitelist
     * @param _recipient Address to remove
     */
    function removeRecipient(address _recipient) public onlyAdmin {
        require(whitelisted[_recipient], "Recipient not whitelisted");
        whitelisted[_recipient] = false;
        console.log("Recipient removed from whitelist:", _recipient);
        emit RecipientRemoved(_recipient, block.timestamp);
    }
    
    /**
     * @notice Release funds to whitelisted recipient (after time-lock expires)
     * @param _recipient Whitelisted recipient address
     * @param _amount Amount in wei to release
     */
    function releaseTranche(address payable _recipient, uint256 _amount) 
        public 
        onlyAdmin 
        afterVesting 
        onlyWhitelisted(_recipient) 
    {
        require(_amount > 0, "Amount must be greater than zero");
        require(address(this).balance >= _amount, "Insufficient contract balance");
        
        withdrawn[_recipient] += _amount;
        
        (bool success, ) = _recipient.call{value: _amount}("");
        require(success, "Transfer failed");
        
        console.log("Tranche released:", _amount, "wei to", _recipient);
        emit TrancheReleased(_recipient, _amount, block.timestamp);
    }
    
    /**
     * @notice Admin can extend time-lock (only before it expires)
     * @param _newDelayInSeconds Additional delay from current time
     */
    function updateVestingTime(uint256 _newDelayInSeconds) public onlyAdmin {
        require(block.timestamp < vestingStartTime, "Vesting already started");
        vestingStartTime = block.timestamp + _newDelayInSeconds;
        console.log("Vesting time updated to:", vestingStartTime);
        emit VestingTimeUpdated(vestingStartTime, block.timestamp);
    }
    
    /**
     * @notice Admin can manually toggle emergency lock (for demo/testing)
     * @dev This allows instant lock/unlock regardless of time-lock
     */
    function toggleEmergencyLock() public onlyAdmin {
        emergencyLocked = !emergencyLocked;
        console.log("Emergency lock toggled:", emergencyLocked);
        emit EmergencyLockToggled(emergencyLocked, block.timestamp);
    }
    
    // ============ View Functions ============
    
    /**
     * @notice Get current contract balance
     * @return Current ETH balance in wei
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @notice Check countdown until vesting unlocks
     * @return Seconds remaining (0 if already unlocked)
     */
    function timeUntilVesting() public view returns (uint256) {
        if (block.timestamp >= vestingStartTime) {
            return 0;
        }
        return vestingStartTime - block.timestamp;
    }
    
    /**
     * @notice Get total withdrawn by specific recipient
     * @param _recipient Recipient address
     * @return Total amount withdrawn in wei
     */
    function getWithdrawnAmount(address _recipient) public view returns (uint256) {
        return withdrawn[_recipient];
    }
    
    /**
     * @notice Check if vault is still time-locked
     * @return true if locked, false if unlocked
     */
    function isLocked() public view returns (bool) {
        return block.timestamp < vestingStartTime || emergencyLocked;
    }
    
    // ============ Fallback Functions ============
    
    /**
     * @notice Receive ETH sent directly to contract
     */
    receive() external payable {
        totalDeposited += msg.value;
        emit FundsDeposited(msg.sender, msg.value, block.timestamp);
    }
    
    /**
     * @notice Fallback for unknown function calls with ETH
     */
    fallback() external payable {
        totalDeposited += msg.value;
        emit FundsDeposited(msg.sender, msg.value, block.timestamp);
    }
}
