const { ethers } = require("hardhat");

/**
 * Interaction script for SimpleVault.
 * Requires the contract to be already deployed and its address
 * to be in deployments.json or defined manually below.
 */
async function main() {
  console.log("🔧 Interacting with SimpleVault...\n");

  // Read contract address
  let contractAddress;
  try {
    const deployments = require("../deployments.json");
    contractAddress = deployments.contractAddress;
  } catch {
    // Replace with your deployed address if the file doesn't exist
    contractAddress = "0x...";
  }

  const [owner, user1, user2] = await ethers.getSigners();
  const vault = await ethers.getContractAt("SimpleVault", contractAddress);

  console.log(`📍 Contract: ${contractAddress}`);
  console.log(`👤 Owner:    ${owner.address}`);
  console.log(`👤 User1:    ${user1.address}\n`);

  // --- Deposit ---
  console.log("1️⃣  Depositing 0.5 ETH from user1...");
  const depositTx = await vault.connect(user1).deposit({
    value: ethers.parseEther("0.5"),
  });
  await depositTx.wait();
  console.log(`   ✅ TX: ${depositTx.hash}`);

  let bal = await vault.getBalance(user1.address);
  console.log(`   💰 user1 balance in vault: ${ethers.formatEther(bal)} ETH\n`);

  // --- Second deposit ---
  console.log("2️⃣  Depositing 0.3 ETH more from user1...");
  const depositTx2 = await vault.connect(user1).deposit({
    value: ethers.parseEther("0.3"),
  });
  await depositTx2.wait();

  bal = await vault.getBalance(user1.address);
  console.log(`   💰 user1 balance in vault: ${ethers.formatEther(bal)} ETH\n`);

  // --- Partial withdraw ---
  console.log("3️⃣  Withdrawing 0.2 ETH from user1...");
  const withdrawTx = await vault
    .connect(user1)
    .withdraw(ethers.parseEther("0.2"));
  await withdrawTx.wait();

  bal = await vault.getBalance(user1.address);
  console.log(`   💰 user1 balance in vault: ${ethers.formatEther(bal)} ETH\n`);

  // --- Total in contract ---
  const total = await vault.getTotalBalance();
  console.log(`4️⃣  Total in contract: ${ethers.formatEther(total)} ETH\n`);

  // --- Pause contract (owner only) ---
  console.log("5️⃣  Pausing contract (owner)...");
  const pauseTx = await vault.connect(owner).pause();
  await pauseTx.wait();
  console.log(`   ⏸️  Contract paused: ${await vault.paused()}\n`);

  // --- Try depositing while paused ---
  console.log("6️⃣  Attempting to deposit while paused...");
  try {
    await vault.connect(user2).deposit({ value: ethers.parseEther("0.1") });
  } catch (e) {
    console.log(`   ❌ Expected error: ContractIsPaused\n`);
  }

  // --- Unpause contract ---
  console.log("7️⃣  Unpausing contract...");
  const unpauseTx = await vault.connect(owner).unpause();
  await unpauseTx.wait();
  console.log(`   ▶️  Contract paused: ${await vault.paused()}\n`);

  // --- Withdraw all ---
  console.log("8️⃣  Withdrawing everything from user1...");
  const withdrawAllTx = await vault.connect(user1).withdrawAll();
  await withdrawAllTx.wait();

  bal = await vault.getBalance(user1.address);
  console.log(`   💰 Final user1 balance in vault: ${ethers.formatEther(bal)} ETH\n`);

  console.log("🎉 Interaction completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
