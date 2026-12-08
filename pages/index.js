import { useContext, useEffect, useState } from 'react'
import NFTCardList from '../src/components/organisms/NFTCardList'
import { Web3Context } from '../src/components/providers/Web3Provider'
import { LinearProgress } from '@mui/material'
import UnsupportedChain from '../src/components/molecules/UnsupportedChain'
import { mapAvailableMarketItems } from '../src/utils/nft'
import { hiIN } from '@mui/material/locale'

export default function Home () {
  const [nfts, setNfts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const { marketplaceContract, nftContract, isReady, network, hasWeb3 } = useContext(Web3Context)

  useEffect(() => {
    console.log("🧪 useEffect triggered");
    console.log("🔍 isReady:", isReady);
    console.log("📦 nftContract:", nftContract);
    console.log("📦 marketplaceContract:", marketplaceContract);
    console.log(hasWeb3);
    if (!isReady || !nftContract || !marketplaceContract) {
      console.log("⏳ Waiting for contracts to be ready...");
      return;
    }
  
    loadNFTs();
  }, [isReady, nftContract, marketplaceContract]);

  async function loadNFTs() {
    try {
      if (!isReady || !hasWeb3 || !marketplaceContract || !nftContract) {
        console.log("⏳ Waiting for contracts to using be ready...");
        return;
      }

      console.log("⏳ marketplaceContract:", marketplaceContract);

      if (typeof marketplaceContract.fetchAvailableMarketItems !== 'function') {
        console.error("❌ fetchAvailableMarketItems method does not exist in the marketplaceContract.");
        return;
      }

      const data = await marketplaceContract.fetchAvailableMarketItems();
      console.log("🧾 Fetched result (raw):", data);
      console.log("🔢 Length of fetched items:", data.length);

      if (!Array.isArray(data) || data.length === 0) {
        console.log("No items available for sale.");
        setIsLoading(false);
        return;
      }

      const items = await Promise.all(
        data.map(async (item) => {
          try {
            console.log("hello")
            return await mapAvailableMarketItems(nftContract)(item);
          } catch (err) {
            
            console.error("Error mapping item:", err);
            return null;
          }
        })
      );

      setNfts(items.filter(item => item !== null));
    } catch (error) {
      console.error("❌ Error fetching available market items:", error);
    } finally {
      setIsLoading(false);
    }
  }

  if (!network) return <UnsupportedChain />
  if (isLoading) return <LinearProgress />
  if (!isLoading && !nfts.length) return <h1>No NFTs for sale</h1>

  return (
    <NFTCardList nfts={nfts} setNfts={setNfts} withCreateNFT={false} />
  )
}
