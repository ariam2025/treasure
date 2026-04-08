const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("SimpleVault", function () {
  // -------------------------
  // Fixture
  // -------------------------
  async function deployVaultFixture() {
    const [owner, user1, user2] = await ethers.getSigners();
    const SimpleVault = await ethers.getContractFactory("SimpleVault");
    const vault = await SimpleVault.deploy();
    return { vault, owner, user1, user2 };
  }

  // -------------------------
  // Deploy
  // -------------------------
  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      const { vault, owner } = await loadFixture(deployVaultFixture);
      expect(await vault.owner()).to.equal(owner.address);
    });

    it("Should start unpaused", async function () {
      const { vault } = await loadFixture(deployVaultFixture);
      expect(await vault.paused()).to.equal(false);
    });

    it("Should have zero total balance initially", async function () {
      const { vault } = await loadFixture(deployVaultFixture);
      expect(await vault.getTotalBalance()).to.equal(0n);
    });
  });

  // -------------------------
  // Deposit
  // -------------------------
  describe("Deposit", function () {
    it("Should allow users to deposit ETH", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);
      const amount = ethers.parseEther("1.0");

      await vault.connect(user1).deposit({ value: amount });

      expect(await vault.getBalance(user1.address)).to.equal(amount);
    });

    it("Should emit Deposited event with correct args", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);
      const amount = ethers.parseEther("0.5");

      await expect(vault.connect(user1).deposit({ value: amount }))
        .to.emit(vault, "Deposited")
        .withArgs(user1.address, amount, await getBlockTimestamp());
    });

    it("Should revert when depositing 0 ETH", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await expect(
        vault.connect(user1).deposit({ value: 0n })
      ).to.be.revertedWithCustomError(vault, "ZeroAmountNotAllowed");
    });

    it("Should accumulate multiple deposits correctly", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(user1).deposit({ value: ethers.parseEther("1.0") });
      await vault.connect(user1).deposit({ value: ethers.parseEther("0.5") });

      expect(await vault.getBalance(user1.address)).to.equal(
        ethers.parseEther("1.5")
      );
    });

    it("Should track balances independently per user", async function () {
      const { vault, user1, user2 } = await loadFixture(deployVaultFixture);

      await vault.connect(user1).deposit({ value: ethers.parseEther("1.0") });
      await vault.connect(user2).deposit({ value: ethers.parseEther("2.0") });

      expect(await vault.getBalance(user1.address)).to.equal(ethers.parseEther("1.0"));
      expect(await vault.getBalance(user2.address)).to.equal(ethers.parseEther("2.0"));
    });
  });

  // -------------------------
  // Withdraw
  // -------------------------
  describe("Withdraw", function () {
    it("Should allow users to withdraw a partial amount", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(user1).deposit({ value: ethers.parseEther("2.0") });
      await vault.connect(user1).withdraw(ethers.parseEther("1.0"));

      expect(await vault.getBalance(user1.address)).to.equal(
        ethers.parseEther("1.0")
      );
    });

    it("Should emit Withdrawn event", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);
      const amount = ethers.parseEther("1.0");

      await vault.connect(user1).deposit({ value: amount });

      await expect(vault.connect(user1).withdraw(amount))
        .to.emit(vault, "Withdrawn")
        .withArgs(user1.address, amount, await getBlockTimestamp());
    });

    it("Should revert if user has insufficient balance", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(user1).deposit({ value: ethers.parseEther("0.5") });

      await expect(
        vault.connect(user1).withdraw(ethers.parseEther("1.0"))
      ).to.be.revertedWithCustomError(vault, "InsufficientBalance");
    });

    it("Should revert when withdrawing 0", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await expect(
        vault.connect(user1).withdraw(0n)
      ).to.be.revertedWithCustomError(vault, "ZeroAmountNotAllowed");
    });
  });

  // -------------------------
  // WithdrawAll
  // -------------------------
  describe("WithdrawAll", function () {
    it("Should withdraw the entire balance", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(user1).deposit({ value: ethers.parseEther("3.0") });
      await vault.connect(user1).withdrawAll();

      expect(await vault.getBalance(user1.address)).to.equal(0n);
    });

    it("Should revert if balance is zero", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await expect(
        vault.connect(user1).withdrawAll()
      ).to.be.revertedWithCustomError(vault, "InsufficientBalance");
    });
  });

  // -------------------------
  // Pause / Unpause
  // -------------------------
  describe("Pause & Unpause", function () {
    it("Should allow owner to pause and unpause", async function () {
      const { vault, owner } = await loadFixture(deployVaultFixture);

      await vault.connect(owner).pause();
      expect(await vault.paused()).to.equal(true);

      await vault.connect(owner).unpause();
      expect(await vault.paused()).to.equal(false);
    });

    it("Should revert deposit when paused", async function () {
      const { vault, owner, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(owner).pause();

      await expect(
        vault.connect(user1).deposit({ value: ethers.parseEther("1.0") })
      ).to.be.revertedWithCustomError(vault, "ContractIsPaused");
    });

    it("Should revert withdraw when paused", async function () {
      const { vault, owner, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(user1).deposit({ value: ethers.parseEther("1.0") });
      await vault.connect(owner).pause();

      await expect(
        vault.connect(user1).withdraw(ethers.parseEther("0.5"))
      ).to.be.revertedWithCustomError(vault, "ContractIsPaused");
    });

    it("Should revert if non-owner tries to pause", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);

      await expect(
        vault.connect(user1).pause()
      ).to.be.revertedWithCustomError(vault, "NotOwner");
    });
  });

  // -------------------------
  // Ownership Transfer
  // -------------------------
  describe("Ownership Transfer", function () {
    it("Should transfer ownership correctly", async function () {
      const { vault, owner, user1 } = await loadFixture(deployVaultFixture);

      await vault.connect(owner).transferOwnership(user1.address);
      expect(await vault.owner()).to.equal(user1.address);
    });

    it("Should emit OwnershipTransferred event", async function () {
      const { vault, owner, user1 } = await loadFixture(deployVaultFixture);

      await expect(vault.connect(owner).transferOwnership(user1.address))
        .to.emit(vault, "OwnershipTransferred")
        .withArgs(owner.address, user1.address);
    });

    it("Should revert transfer to zero address", async function () {
      const { vault, owner } = await loadFixture(deployVaultFixture);

      await expect(
        vault.connect(owner).transferOwnership(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(vault, "InvalidAddress");
    });
  });

  // -------------------------
  // Receive fallback
  // -------------------------
  describe("Receive fallback", function () {
    it("Should accept ETH via direct transfer", async function () {
      const { vault, user1 } = await loadFixture(deployVaultFixture);
      const amount = ethers.parseEther("1.0");

      await user1.sendTransaction({ to: await vault.getAddress(), value: amount });

      expect(await vault.getBalance(user1.address)).to.equal(amount);
    });
  });
});

// Helper: gets the next block timestamp
async function getBlockTimestamp() {
  const block = await ethers.provider.getBlock("latest");
  return block.timestamp + 1;
}
