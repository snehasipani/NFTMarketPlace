export function getProvider () {
  if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
    if (window.ethereum.isMetaMask) return 'Metamask'
    if (window.ethereum.isImToken) return 'imToken'
  }
  return 'Wallet'
}

export const chains = {
  sepoliaTestnet: {
    name: 'Ethereum Testnet Sepolia',
    chain: 'ETH',
    rpc: [

      'https://eth-sepolia.g.alchemy.com/v2/2bAeptbnswgLIxZGT_3zzU1RcyAXm_3Q'
    ],
    faucets: [
      'https://sepoliafaucet.com/',
      'https://faucet.quicknode.com/ethereum/sepolia'
    ],
    nativeCurrency: {
      name: 'Sepolia Ether',
      symbol: 'ETH',
      decimals: 18
    },
    infoURL: 'https://sepolia.dev/',
    shortName: 'sep',
    chainId: 11155111,
    networkId: 11155111,
    explorers: [
      {
        name: 'Etherscan',
        url: 'https://sepolia.etherscan.io',
        standard: 'EIP3091'
      }
    ]
  },
  localhost: {
    name: 'Localhost',
    chain: 'ETH',
    rpc: ['http://localhost:8545'], // Default RPC URL for Hardhat
    faucets: [],
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18
    },
    infoURL: 'http://localhost:8545',
    shortName: 'localhost',
    chainId: 1337, // Common chain ID for local Hardhat Network
    networkId: 1337, // Same as chainId for localhost
    explorers: []
  }
}
