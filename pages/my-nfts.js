import { LinearProgress } from '@mui/material'
import { useContext, useEffect, useState } from 'react'
import InstallMetamask from '../src/components/molecules/InstallMetamask'
import NFTCardList from '../src/components/organisms/NFTCardList'
import { Web3Context } from '../src/components/providers/Web3Provider'
import { mapCreatedAndOwnedTokenIdsAsMarketItems, getUniqueOwnedAndCreatedTokenIds } from '../src/utils/nft'
import UnsupportedChain from '../src/components/molecules/UnsupportedChain'
import ConnectWalletMessage from '../src/components/molecules/ConnectWalletMessage'

export default function CreatorDashboard () {
  const [nfts, setNfts] = useState([])
  const { account, marketplaceContract, nftContract, isReady, hasWeb3, network } = useContext(Web3Context)
  const [isLoading, setIsLoading] = useState(true)
  const [hasWindowEthereum, setHasWindowEthereum] = useState(false)

  useEffect(() => {
    setHasWindowEthereum(window.ethereum)
  }, [])

  useEffect(() => {
    if (!isReady || !nftContract || !marketplaceContract) {
      console.log("⏳ Waiting for contracts to be ready...");
      return;
    }

    loadNFTs();
  }, [isReady, nftContract, marketplaceContract]);
  
  useEffect(() => {
    async function init() {
      if (typeof window.ethereum !== 'undefined') {
        try {
          await window.ethereum.request({ method: 'eth_requestAccounts' });
          loadNFTs();
        } catch (err) {
          console.error("User denied wallet connection", err);
        }
      } else {
        console.error("MetaMask not found");
      }
    }
  
    init();
  }, []);
  

  async function loadNFTs () {
    try {
      if (!isReady || !hasWeb3) return;

      // Fetch unique owned and created token IDs
      const myUniqueCreatedAndOwnedTokenIds = await getUniqueOwnedAndCreatedTokenIds(nftContract);
      
      // Check if the token IDs array is valid
      if (!Array.isArray(myUniqueCreatedAndOwnedTokenIds) || myUniqueCreatedAndOwnedTokenIds.length === 0) {
        console.log("No NFTs found.");
        setNfts([]);
        return;
      }

      // Map the token IDs to market items
      const myNfts = await Promise.all(
        myUniqueCreatedAndOwnedTokenIds.map(async (tokenId) => {
          try {
            return await mapCreatedAndOwnedTokenIdsAsMarketItems(marketplaceContract, nftContract, account)(tokenId);
          } catch (err) {
            console.error(`Error mapping token ID ${tokenId}:`, err);
            return null; // Optionally handle errors differently
          }
        })
      );

      // Filter out any null values caused by errors
      setNfts(myNfts.filter(item => item !== null));
    } catch (error) {
      console.error("❌ Error loading NFTs:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (!hasWindowEthereum) return <InstallMetamask />
  if (!hasWeb3) return <ConnectWalletMessage />
  if (!network) return <UnsupportedChain />
  if (isLoading) return <LinearProgress />

  // Display a message if there are no NFTs
  if (nfts.length === 0) {
    return <div>No NFTs found. Start creating or purchasing some!</div>
  }

  return (
    <NFTCardList nfts={nfts} setNfts={setNfts} withCreateNFT={true} />
  )
}
