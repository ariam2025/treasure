const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting SimpleVault deployment...\n");

  // Get the deployer
  const [deployer] = await ethers.getSigners();
  console.log(`📋 Deployer: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Deployer balance: ${ethers.formatEther(balance)} ETH\n`);

  // Deploy the contract
  const SimpleVault = await ethers.getContractFactory("SimpleVault");
  console.log("⏳ Deploying contract...");

  const vault = await SimpleVault.deploy();
  await vault.waitForDeployment();

  const contractAddress = await vault.getAddress();

  console.log("✅ SimpleVault deployed successfully!");
  console.log(`📍 Contract address: ${contractAddress}`);
  console.log(`🔗 Owner: ${await vault.owner()}`);
  console.log(`⏸️  Paused: ${await vault.paused()}\n`);

  // Save deployment info to a file for reference
  const fs = require("fs");
  const deployInfo = {
    network: hre.network.name,
    contractAddress,
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    "./deployments.json",
    JSON.stringify(deployInfo, null, 2)
  );

  console.log("📄 Deployment info saved to deployments.json");
  console.log("\n🎉 Deployment complete!");

  // Post-deploy instructions
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("\n📝 To verify on Etherscan:");
    console.log(`npx hardhat verify --network ${hre.network.name} ${contractAddress}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment error:", error);
    process.exit(1);
  });
