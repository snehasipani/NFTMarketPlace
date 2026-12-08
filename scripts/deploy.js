const hardhat = require("hardhat");
const { ethers } = hardhat;
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config();

function replaceEnvContractAddresses(marketplaceAddress, nftAddress, networkName) {
  const envFilePath = path.resolve(__dirname, "..", ".env");
  const envFile = fs.existsSync(envFilePath)
    ? fs.readFileSync(envFilePath, "utf-8")
    : "";
  const env = dotenv.parse(envFile);

  env[`MARKETPLACE_CONTRACT_ADDRESS_${networkName}`] = marketplaceAddress;
  env[`NFT_CONTRACT_ADDRESS_${networkName}`] = nftAddress;

  const newEnv = Object.entries(env)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  fs.writeFileSync(envFilePath, newEnv);
}

async function main() {
  const Marketplace = await ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy();
  await marketplace.waitForDeployment(); // ethers v6

  console.log("✅ Marketplace deployed to:", marketplace.target); // .target instead of .address in ethers v6

  const NFT = await ethers.getContractFactory("NFT");
  const nft = await NFT.deploy(marketplace.target); // Pass correct address
  await nft.waitForDeployment();

  console.log("✅ NFT deployed to:", nft.target);

  const networkName = process.env.HARDHAT_NETWORK || "localhost";
  replaceEnvContractAddresses(
    marketplace.target,
    nft.target,
    networkName.toUpperCase()
  );
}

main().catch((err) => {
  console.error("❌ Deployment failed:", err);
  process.exit(1);
});
