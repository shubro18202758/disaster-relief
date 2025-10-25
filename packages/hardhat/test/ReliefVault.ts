import { expect } from "chai";
import { ethers } from "hardhat";
import { ReliefVault } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("ReliefVault", function () {
  let reliefVault: ReliefVault;
  let admin: HardhatEthersSigner;
  let recipient1: HardhatEthersSigner;
  let recipient2: HardhatEthersSigner;
  let donor1: HardhatEthersSigner;
  let donor2: HardhatEthersSigner;
  let unauthorized: HardhatEthersSigner;

  const VESTING_DELAY = 3600; // 1 hour
  const DONATION_AMOUNT = ethers.parseEther("1.0"); // 1 ETH
  const TRANCHE_AMOUNT = ethers.parseEther("0.5"); // 0.5 ETH

  beforeEach(async () => {
    [admin, recipient1, recipient2, donor1, donor2, unauthorized] = await ethers.getSigners();
    
    const reliefVaultFactory = await ethers.getContractFactory("ReliefVault");
    reliefVault = (await reliefVaultFactory.deploy(VESTING_DELAY)) as ReliefVault;
    await reliefVault.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct admin", async function () {
      expect(await reliefVault.admin()).to.equal(admin.address);
    });

    it("Should set correct vesting time", async function () {
      const currentTime = await time.latest();
      const vestingTime = await reliefVault.vestingStartTime();
      expect(vestingTime).to.be.closeTo(currentTime + VESTING_DELAY, 5);
    });

    it("Should initialize with zero balance", async function () {
      expect(await reliefVault.getBalance()).to.equal(0);
    });

    it("Should initialize with zero total deposited", async function () {
      expect(await reliefVault.totalDeposited()).to.equal(0);
    });

    it("Should start in locked state", async function () {
      expect(await reliefVault.isLocked()).to.be.true;
    });
  });

  describe("Donations", function () {
    it("Should accept donations via deposit() function", async function () {
      await reliefVault.connect(donor1).deposit({ value: DONATION_AMOUNT });
      expect(await reliefVault.getBalance()).to.equal(DONATION_AMOUNT);
      expect(await reliefVault.totalDeposited()).to.equal(DONATION_AMOUNT);
    });

    it("Should emit FundsDeposited event", async function () {
      const tx = reliefVault.connect(donor1).deposit({ value: DONATION_AMOUNT });
      await expect(tx)
        .to.emit(reliefVault, "FundsDeposited")
        .withArgs(donor1.address, DONATION_AMOUNT, await time.latest() + 1);
    });

    it("Should accept donations via receive() fallback", async function () {
      await donor1.sendTransaction({
        to: await reliefVault.getAddress(),
        value: DONATION_AMOUNT,
      });
      expect(await reliefVault.getBalance()).to.equal(DONATION_AMOUNT);
    });

    it("Should track multiple donations", async function () {
      await reliefVault.connect(donor1).deposit({ value: DONATION_AMOUNT });
      await reliefVault.connect(donor2).deposit({ value: DONATION_AMOUNT });
      
      expect(await reliefVault.getBalance()).to.equal(DONATION_AMOUNT * 2n);
      expect(await reliefVault.totalDeposited()).to.equal(DONATION_AMOUNT * 2n);
    });

    it("Should reject zero donations", async function () {
      await expect(
        reliefVault.connect(donor1).deposit({ value: 0 })
      ).to.be.revertedWith("Deposit amount must be greater than zero");
    });
  });

  describe("Recipient Management", function () {
    it("Should allow admin to add recipient", async function () {
      await reliefVault.addRecipient(recipient1.address);
      expect(await reliefVault.whitelisted(recipient1.address)).to.be.true;
    });

    it("Should emit RecipientAdded event", async function () {
      const tx = reliefVault.addRecipient(recipient1.address);
      await expect(tx)
        .to.emit(reliefVault, "RecipientAdded")
        .withArgs(recipient1.address, await time.latest() + 1);
    });

    it("Should not allow non-admin to add recipient", async function () {
      await expect(
        reliefVault.connect(unauthorized).addRecipient(recipient1.address)
      ).to.be.revertedWith("Only admin can perform this action");
    });

    it("Should not allow adding zero address", async function () {
      await expect(
        reliefVault.addRecipient(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid recipient address");
    });

    it("Should not allow adding duplicate recipient", async function () {
      await reliefVault.addRecipient(recipient1.address);
      await expect(
        reliefVault.addRecipient(recipient1.address)
      ).to.be.revertedWith("Recipient already whitelisted");
    });

    it("Should allow admin to remove recipient", async function () {
      await reliefVault.addRecipient(recipient1.address);
      await reliefVault.removeRecipient(recipient1.address);
      expect(await reliefVault.whitelisted(recipient1.address)).to.be.false;
    });

    it("Should emit RecipientRemoved event", async function () {
      await reliefVault.addRecipient(recipient1.address);
      const tx = reliefVault.removeRecipient(recipient1.address);
      await expect(tx)
        .to.emit(reliefVault, "RecipientRemoved")
        .withArgs(recipient1.address, await time.latest() + 1);
    });

    it("Should not allow removing non-whitelisted recipient", async function () {
      await expect(
        reliefVault.removeRecipient(recipient1.address)
      ).to.be.revertedWith("Recipient not whitelisted");
    });
  });

  describe("Fund Release (Time-Lock)", function () {
    beforeEach(async () => {
      // Setup: Add funds and whitelist recipient
      await reliefVault.connect(donor1).deposit({ value: ethers.parseEther("10.0") });
      await reliefVault.addRecipient(recipient1.address);
    });

    it("Should not release funds before vesting time", async function () {
      await expect(
        reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT)
      ).to.be.revertedWith("Time lock still active");
    });

    it("Should release funds after vesting time", async function () {
      // Fast-forward time
      await time.increase(VESTING_DELAY + 1);
      
      const initialBalance = await ethers.provider.getBalance(recipient1.address);
      await reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT);
      const finalBalance = await ethers.provider.getBalance(recipient1.address);
      
      expect(finalBalance - initialBalance).to.equal(TRANCHE_AMOUNT);
    });

    it("Should emit TrancheReleased event", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      const tx = reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT);
      await expect(tx)
        .to.emit(reliefVault, "TrancheReleased")
        .withArgs(recipient1.address, TRANCHE_AMOUNT, await time.latest() + 1);
    });

    it("Should track withdrawn amounts per recipient", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      await reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT);
      expect(await reliefVault.getWithdrawnAmount(recipient1.address)).to.equal(TRANCHE_AMOUNT);
    });

    it("Should not release to non-whitelisted recipient", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      await expect(
        reliefVault.releaseTranche(recipient2.address, TRANCHE_AMOUNT)
      ).to.be.revertedWith("Recipient not whitelisted");
    });

    it("Should not allow non-admin to release funds", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      await expect(
        reliefVault.connect(unauthorized).releaseTranche(recipient1.address, TRANCHE_AMOUNT)
      ).to.be.revertedWith("Only admin can perform this action");
    });

    it("Should not release zero amount", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      await expect(
        reliefVault.releaseTranche(recipient1.address, 0)
      ).to.be.revertedWith("Amount must be greater than zero");
    });

    it("Should not release more than balance", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      const balance = await reliefVault.getBalance();
      await expect(
        reliefVault.releaseTranche(recipient1.address, balance + 1n)
      ).to.be.revertedWith("Insufficient contract balance");
    });

    it("Should handle multiple tranches to same recipient", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      await reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT);
      await reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT);
      
      expect(await reliefVault.getWithdrawnAmount(recipient1.address)).to.equal(TRANCHE_AMOUNT * 2n);
    });

    it("Should handle tranches to different recipients", async function () {
      await reliefVault.addRecipient(recipient2.address);
      await time.increase(VESTING_DELAY + 1);
      
      await reliefVault.releaseTranche(recipient1.address, TRANCHE_AMOUNT);
      await reliefVault.releaseTranche(recipient2.address, TRANCHE_AMOUNT);
      
      expect(await reliefVault.getWithdrawnAmount(recipient1.address)).to.equal(TRANCHE_AMOUNT);
      expect(await reliefVault.getWithdrawnAmount(recipient2.address)).to.equal(TRANCHE_AMOUNT);
    });
  });

  describe("Vesting Time Management", function () {
    it("Should allow admin to update vesting time before it starts", async function () {
      const newDelay = 7200; // 2 hours
      await reliefVault.updateVestingTime(newDelay);
      
      const currentTime = await time.latest();
      const newVestingTime = await reliefVault.vestingStartTime();
      expect(newVestingTime).to.be.closeTo(currentTime + newDelay, 5);
    });

    it("Should emit VestingTimeUpdated event", async function () {
      const newDelay = 7200;
      const tx = reliefVault.updateVestingTime(newDelay);
      
      const currentTime = await time.latest();
      await expect(tx)
        .to.emit(reliefVault, "VestingTimeUpdated");
    });

    it("Should not allow updating vesting time after it starts", async function () {
      await time.increase(VESTING_DELAY + 1);
      
      await expect(
        reliefVault.updateVestingTime(7200)
      ).to.be.revertedWith("Vesting already started");
    });

    it("Should not allow non-admin to update vesting time", async function () {
      await expect(
        reliefVault.connect(unauthorized).updateVestingTime(7200)
      ).to.be.revertedWith("Only admin can perform this action");
    });
  });

  describe("View Functions", function () {
    it("Should return correct balance", async function () {
      await reliefVault.connect(donor1).deposit({ value: DONATION_AMOUNT });
      expect(await reliefVault.getBalance()).to.equal(DONATION_AMOUNT);
    });

    it("Should return time until vesting", async function () {
      const timeLeft = await reliefVault.timeUntilVesting();
      expect(timeLeft).to.be.closeTo(VESTING_DELAY, 5);
    });

    it("Should return zero when vesting time passed", async function () {
      await time.increase(VESTING_DELAY + 1);
      expect(await reliefVault.timeUntilVesting()).to.equal(0);
    });

    it("Should return locked status correctly", async function () {
      expect(await reliefVault.isLocked()).to.be.true;
      
      await time.increase(VESTING_DELAY + 1);
      expect(await reliefVault.isLocked()).to.be.false;
    });

    it("Should return zero for recipients with no withdrawals", async function () {
      expect(await reliefVault.getWithdrawnAmount(recipient1.address)).to.equal(0);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle receiving ETH with no data", async function () {
      await donor1.sendTransaction({
        to: await reliefVault.getAddress(),
        value: DONATION_AMOUNT,
      });
      
      expect(await reliefVault.getBalance()).to.equal(DONATION_AMOUNT);
    });

    it("Should handle multiple operations in sequence", async function () {
      // Donate
      await reliefVault.connect(donor1).deposit({ value: ethers.parseEther("5.0") });
      
      // Whitelist recipients
      await reliefVault.addRecipient(recipient1.address);
      await reliefVault.addRecipient(recipient2.address);
      
      // Fast-forward
      await time.increase(VESTING_DELAY + 1);
      
      // Release to both
      await reliefVault.releaseTranche(recipient1.address, ethers.parseEther("2.0"));
      await reliefVault.releaseTranche(recipient2.address, ethers.parseEther("2.0"));
      
      // Verify balances
      expect(await reliefVault.getBalance()).to.equal(ethers.parseEther("1.0"));
      expect(await reliefVault.totalDeposited()).to.equal(ethers.parseEther("5.0"));
    });
  });
});
