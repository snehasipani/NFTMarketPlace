// import { createContext, useEffect, useState } from 'react';
// import Web3Modal from 'web3modal';
// import { ethers } from 'ethers';
// import NFT from '../../../artifacts/contracts/NFT.sol/NFT.json';
// import Market from '../../../artifacts/contracts/Marketplace.sol/Marketplace.json';
// import axios from 'axios';
// import { JsonRpcProvider } from 'ethers';

// const contextDefaultValues = {
//   account: '',
//   network: 'localhost',
//   balance: 0,
//   connectWallet: () => {},
//   marketplaceContract: null,
//   nftContract: null,
//   isReady: false,
//   hasWeb3: false,
// };

// const networkNames = {
//   sepolia: 'SEPOLIA',
//   hardhat: 'LOCALHOST',
//   localhost: 'LOCALHOST', // Ensure localhost is correctly mapped here
//   unknown: 'LOCALHOST',
// };

// export const Web3Context = createContext(contextDefaultValues);

// export default function Web3Provider({ children }) {
//   const [hasWeb3, setHasWeb3] = useState(contextDefaultValues.hasWeb3);
//   const [account, setAccount] = useState(contextDefaultValues.account);
//   const [network, setNetwork] = useState(contextDefaultValues.network);
//   const [balance, setBalance] = useState(contextDefaultValues.balance);
//   const [marketplaceContract, setMarketplaceContract] = useState(contextDefaultValues.marketplaceContract);
//   const [nftContract, setNFTContract] = useState(contextDefaultValues.nftContract);
//   const [isReady, setIsReady] = useState(contextDefaultValues.isReady);
//   const [provider, setProvider] = useState(null);
//   const [signer, setSigner] = useState(null);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (provider) {
//         provider.removeListener('accountsChanged', handleAccountsChanged);
//         provider.removeListener('chainChanged', handleChainChanged);
//       }
//     };
//   }, [provider]);

//   useEffect(() => {
//     initializeWeb3WithoutSigner();
//   }, []);

//   useEffect(() => {
//     if (hasWeb3 && account && network && nftContract && marketplaceContract) {
//       setIsReady(true);
//     }
//   }, [hasWeb3, account, network, nftContract, marketplaceContract]);

//   // Initialize Web3 without signer (for Alchemy or fallback if no injected Web3)
//   async function initializeWeb3WithoutSigner() {
//     const localProvider = new JsonRpcProvider('http://localhost:8545'); // Updated for local network (Hardhat/Ganache)
//     setHasWeb3(false);
//     await getAndSetWeb3ContextWithoutSigner(localProvider);
//   }

//   // Initialize Web3 with signer (MetaMask or other injected Web3 provider)
//   async function initializeWeb3() {
//     try {
//       if (!window.ethereum) {
//         console.log('No injected Web3 provider detected, using local network instead');
//         await initializeWeb3WithoutSigner();
//         return;
//       }

//       const web3Modal = new Web3Modal();
//       const connection = await web3Modal.connect();

//       if (!connection) {
//         console.error('Failed to connect to wallet');
//         return;
//       }

//       setHasWeb3(true);

//       const provider = new ethers.BrowserProvider(connection);
//       const signer = await provider.getSigner();
//       setProvider(provider);
//       setSigner(signer);

//       const address = await signer.getAddress();
//       console.log('Signer address:', address);

//       connection.on('accountsChanged', async (accounts) => {
//         if (accounts.length === 0) return;
//         const changedAddress = ethers.utils.getAddress(accounts[0]);
//         await getAndSetAccountAndBalance(provider, changedAddress);
//       });

//       connection.on('chainChanged', initializeWeb3);

//       await getAndSetWeb3ContextWithSigner(provider);
//     } catch (error) {
//       console.error('Error initializing Web3:', error);
//       initializeWeb3WithoutSigner();
//     }
//   }

//   // Fetch account and balance with signer
//   async function getAndSetWeb3ContextWithSigner(provider) {
//     setIsReady(false);

//     const accounts = await provider.send('eth_requestAccounts', []);
//     const signerAddress = accounts[0];
//     const signer = await provider.getSigner();
//     const address = await signer.getAddress();

//     await getAndSetAccountAndBalance(provider, signerAddress);
//     const networkName = await getAndSetNetwork(provider);
//     await setupContracts(signer, networkName);
//     setIsReady(true);
//   }

//   // Fetch account and balance without signer (for fallback network)
//   async function getAndSetWeb3ContextWithoutSigner(provider) {
//     setIsReady(false);
//     const networkName = await getAndSetNetwork(provider);
//     await setupContracts(provider, networkName);
//     setIsReady(true);
//   }

//   // Set account and balance
//   async function getAndSetAccountAndBalance(provider, address) {
//     setAccount(address);
//     const signerBalance = await provider.getBalance(address);
//     const balanceInEther = ethers.formatUnits(signerBalance, 'ether');
//     setBalance(balanceInEther);
//   }

//   // Get network details (now using localhost or hardhat)
//   async function getAndSetNetwork(provider) {
//     const { name } = await provider.getNetwork();
//     console.log('Connected to network:', name);
//     const networkName = networkNames[name] || name.toUpperCase();
//     setNetwork(networkName);
//     return networkName;
//   }

//   // Setup contract instances
//   async function setupContracts(signer, networkName) {
//     if (!networkName) {
//       setMarketplaceContract(null);
//       setNFTContract(null);
//       return false;
//     }

//     const { data } = await axios(`/api/addresses?network=${networkName}`);
//     const marketplaceContract = new ethers.Contract(data.marketplaceAddress, Market.abi, signer);
//     setMarketplaceContract(marketplaceContract);
//     const nftContract = new ethers.Contract(data.nftAddress, NFT.abi, signer);
//     setNFTContract(nftContract);
//     return true;
//   }

//   const connectWallet = async () => {
//     await initializeWeb3();
//   };

//   return (
//     <Web3Context.Provider
//       value={{
//         account,
//         marketplaceContract,
//         nftContract,
//         isReady,
//         network,
//         balance,
//         initializeWeb3,
//         hasWeb3,
//         connectWallet,
//         provider,
//         signer,
//       }}
//     >
//       {children}
//     </Web3Context.Provider>
//   );
// }
import { createContext, useEffect, useState } from 'react';
import Web3Modal from 'web3modal';
import { ethers } from 'ethers';
import NFT from '../../../artifacts/contracts/NFT.sol/NFT.json';
import Market from '../../../artifacts/contracts/Marketplace.sol/Marketplace.json';
import axios from 'axios';
import { JsonRpcProvider } from 'ethers';

const contextDefaultValues = {
  account: '',
  network: 'localhost',
  balance: 0,
  connectWallet: () => {},
  marketplaceContract: null,
  nftContract: null,
  isReady: false,
  hasWeb3: false,
  resellNFT: async () => {}, 
};

const networkNames = {
  sepolia: 'SEPOLIA',
  hardhat: 'LOCALHOST',
  localhost: 'LOCALHOST',
  unknown: 'LOCALHOST',
};

export const Web3Context = createContext(contextDefaultValues);

export default function Web3Provider({ children }) {
  const [hasWeb3, setHasWeb3] = useState(contextDefaultValues.hasWeb3);
  const [account, setAccount] = useState(contextDefaultValues.account);
  const [network, setNetwork] = useState(contextDefaultValues.network);
  const [balance, setBalance] = useState(contextDefaultValues.balance);
  const [marketplaceContract, setMarketplaceContract] = useState(contextDefaultValues.marketplaceContract);
  const [nftContract, setNFTContract] = useState(contextDefaultValues.nftContract);
  const [isReady, setIsReady] = useState(contextDefaultValues.isReady);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (provider) {
        provider.removeListener('accountsChanged', handleAccountsChanged);
        provider.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [provider]);

  useEffect(() => {
    initializeWeb3WithoutSigner();
  }, []);

  useEffect(() => {
    if (hasWeb3 && account && network && nftContract && marketplaceContract) {
      setIsReady(true);
    }
  }, [hasWeb3, account, network, nftContract, marketplaceContract]);

  // Initialize Web3 without signer (for Alchemy or fallback if no injected Web3)
  async function initializeWeb3WithoutSigner() {
    const localProvider = new JsonRpcProvider('http://localhost:8545'); // Updated for local network (Hardhat/Ganache)
    setHasWeb3(false);
    await getAndSetWeb3ContextWithoutSigner(localProvider);
  }

  // Initialize Web3 with signer (MetaMask or other injected Web3 provider)
  async function initializeWeb3() {
    try {
      if (!window.ethereum) {
        console.log('No injected Web3 provider detected, using local network instead');
        await initializeWeb3WithoutSigner();
        return;
      }

      const web3Modal = new Web3Modal();
      const connection = await web3Modal.connect();

      if (!connection) {
        console.error('Failed to connect to wallet');
        return;
      }

      setHasWeb3(true);

      const provider = new ethers.BrowserProvider(connection);
      const signer = await provider.getSigner();
      setProvider(provider);
      setSigner(signer);

      const address = await signer.getAddress();
      console.log('Signer address:', address);

      connection.on('accountsChanged', async (accounts) => {
        if (accounts.length === 0) return;
        const changedAddress = ethers.utils.getAddress(accounts[0]);
        await getAndSetAccountAndBalance(provider, changedAddress);
      });

      connection.on('chainChanged', initializeWeb3);

      await getAndSetWeb3ContextWithSigner(provider);
    } catch (error) {
      console.error('Error initializing Web3:', error);
      initializeWeb3WithoutSigner();
    }
  }

  // Fetch account and balance with signer
  async function getAndSetWeb3ContextWithSigner(provider) {
    setIsReady(false);

    const accounts = await provider.send('eth_requestAccounts', []);
    const signerAddress = accounts[0];
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    await getAndSetAccountAndBalance(provider, signerAddress);
    const networkName = await getAndSetNetwork(provider);
    await setupContracts(signer, networkName);
    setIsReady(true);
  }

  // Fetch account and balance without signer (for fallback network)
  async function getAndSetWeb3ContextWithoutSigner(provider) {
    setIsReady(false);
    const networkName = await getAndSetNetwork(provider);
    await setupContracts(provider, networkName);
    setIsReady(true);
  }

  // Set account and balance
  async function getAndSetAccountAndBalance(provider, address) {
    setAccount(address);
    const signerBalance = await provider.getBalance(address);
    const balanceInEther = ethers.formatUnits(signerBalance, 'ether');
    setBalance(balanceInEther);
  }

  // Get network details (now using localhost or hardhat)
  async function getAndSetNetwork(provider) {
    const { name } = await provider.getNetwork();
    console.log('Connected to network:', name);
    const networkName = networkNames[name] || name.toUpperCase();
    setNetwork(networkName);
    return networkName;
  }

  // Setup contract instances
  async function setupContracts(signer, networkName) {
    if (!networkName) {
      setMarketplaceContract(null);
      setNFTContract(null);
      return false;
    }

    const { data } = await axios(`/api/addresses?network=${networkName}`);
    const marketplaceContract = new ethers.Contract(data.marketplaceAddress, Market.abi, signer);
    setMarketplaceContract(marketplaceContract);
    const nftContract = new ethers.Contract(data.nftAddress, NFT.abi, signer);
    setNFTContract(nftContract);
    return true;
  }

  // Resell NFT function
  const resellNFT = async (marketItemId, priceInEther) => {
    if (!marketplaceContract) {
      console.error('Marketplace contract not initialized');
      return;
    }

    try {
      const priceInWei = ethers.utils.parseEther(priceInEther.toString());
      const tx = await marketplaceContract.resellNFT(marketItemId, priceInWei);
      await tx.wait(); // Wait for the transaction to be mined
      console.log('NFT successfully relisted');
    } catch (error) {
      console.error('Error reselling NFT:', error);
    }
  };

  const connectWallet = async () => {
    await initializeWeb3();
  };

  return (
    <Web3Context.Provider
      value={{
        account,
        marketplaceContract,
        nftContract,
        isReady,
        network,
        balance,
        initializeWeb3,
        hasWeb3,
        connectWallet,
        provider,
        signer,
        resellNFT, // Exposing the resellNFT function to the context
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}
