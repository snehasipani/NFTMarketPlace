import { Grid, LinearProgress, Fade } from '@mui/material';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useContext } from 'react';
import NFTCard from '../molecules/NFTCard';
import NFTCardCreation from '../molecules/NFTCardCreation';
import { ethers } from 'ethers';
import { Web3Context } from '../providers/Web3Provider';
import { mapCreatedAndOwnedTokenIdsAsMarketItems } from '../../utils/nft';

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000"; 
export default function NFTCardList ({ nfts, setNfts, withCreateNFT }) {
  const { account, marketplaceContract, nftContract } = useContext(Web3Context);

  async function updateNFT (index, tokenId) {
    const owner = await nftContract.ownerOf(tokenId);
    console.log("Owner of token", tokenId, "is", owner);
    const updatedNFT = await mapCreatedAndOwnedTokenIdsAsMarketItems(marketplaceContract, nftContract, account)(tokenId);
    setNfts(prevNfts => {
      const updatedNfts = [...prevNfts];
      updatedNfts[index] = updatedNFT;
      return updatedNfts;
    });
  }

  async function addNFTToList (tokenId) {
    const nft = await mapCreatedAndOwnedTokenIdsAsMarketItems(marketplaceContract, nftContract, account)(tokenId);
    setNfts(prevNfts => [nft, ...prevNfts]);
  }

  function NFT ({ nft, index }) {
    if (!nft.owner) {
      return <NFTCardCreation addNFTToList={addNFTToList}/>;
    }

    if (nft.owner === account && nft.marketItemId && !nft.hasMarketApproval) {
      return <NFTCard nft={nft} action="approve" updateNFT={() => updateNFT(index, nft.tokenId)}/>;
    }

    if (nft.owner === account) {
      return <NFTCard nft={nft} action="sell" updateNFT={() => updateNFT(index, nft.tokenId)}/>;
    }
    

    if (nft.seller === account && !nft.sold) {
      return <NFTCard nft={nft} action="cancel" updateNFT={() => updateNFT(index, nft.tokenId)} />;
    }

    if (nft.owner === ZERO_ADDRESS) {
      return <NFTCard nft={nft} action="buy" updateNFT={() => updateNFT(index, nft.tokenId)} />;
    }
    return <NFTCard nft={nft} action="none"/>
    

  }

  return (
    <InfiniteScroll
      dataLength={nfts.length}
      loader={<LinearProgress />}
    >
      <Grid container spacing={3} id="grid">
        {withCreateNFT && (
          <Grid item xs={12} sm={6} md={3}>
            <NFTCardCreation addNFTToList={addNFTToList} />
          </Grid>
        )}
        {nfts.map((nft, i) => (
          <Fade in={true} key={i}>
            <Grid item xs={12} sm={6} md={3}>
              <NFT nft={nft} index={i} />
            </Grid>
          </Fade>
        ))}
      </Grid>
    </InfiniteScroll>
  );
}
