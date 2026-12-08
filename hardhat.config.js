require('dotenv').config();  // Load env variables early
require('@nomicfoundation/hardhat-toolbox');  // Includes ethers, waffle, etherscan etc.

const { PRIVATE_KEY, JSON_RPC_URL, ETHERSCAN_API_KEY } = process.env;

const hardhatConfig = {
  solidity: '0.8.18',
  networks: {
    sepolia: {
      url: JSON_RPC_URL || "",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY.startsWith("0x") ? PRIVATE_KEY : `0x${PRIVATE_KEY}`] : [],
    },
    localhost: {
      url: 'http://127.0.0.1:8545',
      // No need for accounts; Hardhat provides them automatically when using `npx hardhat node`
    },
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY || "",
  },
};

module.exports = hardhatConfig;
