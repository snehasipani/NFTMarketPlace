import { ethers } from 'ethers'; // Import ethers directly
import { useContext, useEffect, useState } from 'react';
import { makeStyles } from '@mui/styles';
import { Card, CardActions, CardContent, CardMedia, Button, Divider, Box, CircularProgress } from '@mui/material';
import { NFTModalContext } from '../providers/NFTModalProvider';
import { Web3Context } from '../providers/Web3Provider';
import NFTDescription from '../atoms/NFTDescription';
import NFTPrice from '../atoms/NFTPrice';
import NFTName from '../atoms/NFTName';
import CardAddresses from './CardAddresses';
import PriceTextField from '../atoms/PriceTextField';
import { parseUnits, formatUnits } from 'ethers';

const useStyles = makeStyles({
  root: {
    width: '100%',
    maxWidth: 345,
  },
  media: {
    height: 200,
    objectFit: 'cover',
    width: '100%',
  },
  cardContent: {
    paddingBottom: '16px',
  },
  firstDivider: {
    margin: '16px 0',
  },
  lastDivider: {
    marginTop: '16px',
  },
  cardActions: {
    justifyContent: 'center',
  },
  addressesAndPrice: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  addessesContainer: {
    flex: 1,
  },
  priceContainer: {
    flex: 1,
    textAlign: 'right',
  },
});

async function getAndSetListingFee(marketplaceContract, setListingFee) {
  if (!marketplaceContract) return;
  const listingFee = await marketplaceContract.getListingFee();
  setListingFee(formatUnits(listingFee, 18));
}

export default function NFTCard({ nft, action, updateNFT }) {
  const { updateModalNFT, toggleModal } = useContext(NFTModalContext);
  const { nftContract, marketplaceContract, hasWeb3, account } = useContext(Web3Context);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [listingFee, setListingFee] = useState('');
  const [priceError, setPriceError] = useState(false);
  const [newPrice, setPrice] = useState(0);
  const classes = useStyles();
  const { name, description, image } = nft;
  const [nftOwner, setNFTOwner] = useState(null);


  useEffect(() => {
    getAndSetListingFee(marketplaceContract, setListingFee);
  }, [marketplaceContract]);

  useEffect(() => {
    const fetchOwner = async () => {
      if (nft.tokenId && nftContract) {
        try {
          const owner = await nftContract.ownerOf(nft.tokenId);
          setNFTOwner(owner); // Set the owner in state
        } catch (error) {
          console.error('Error fetching NFT owner:', error);
        }
      }
    };
  
    fetchOwner();
  }, [nft.tokenId, nftContract]); // Dependency array to rerun when nft.tokenId or nftContract changes
  
  // Modify actions object based on the nft state
  // const actions = {
  //   buy: {
  //     text: 'Buy',
  //     method: buyNft,
  //   },
  //   cancel: {
  //     text: (nft.seller.toLowerCase() === account.toLowerCase() && !nft.canceled) ? 'Cancel Listing' : '',
  //     method: cancelNft,
  //   },
  //   approve: {
  //     text: !nft.hasMarketApproval && nft.seller.toLowerCase() === account.toLowerCase() ? 'Approve for Selling' : '',
  //     method: approveNft,
  //   },
  //   sell: {
  //     text: listingFee ? `Sell (${listingFee} fee)` : 'Sell',
  //     method: sellNft,
  //   },
  //   none: {
  //     text: '',
  //     method: () => {},
  //   },
  // };
  const isOwner = nft?.seller?.toLowerCase?.() === account?.toLowerCase?.();
  const canCancel = isOwner && !nft?.canceled;
  
  const actions = {
    buy: {
      text: 'Buy',
      method: buyNft,
    },
    cancel: {
      text: canCancel ? 'Cancel Listing' : '',
      method: cancelNft,
    },
    approve: {
      text: 'Approve for selling',
      method: approveNft,
    },
    sell: {
      text: listingFee ? `Sell (${listingFee} fee)` : 'Sell',
      method: sellNft,
    },
    none: {
      text: '',
      method: () => {},
    },
  };
  
  // Log the actions object to debug button visibility
  console.log('Actions object:', actions);
  console.log('Current action:', action);

  // Ensure we're seeing the correct value of action and buttons being set
  useEffect(() => {
    if (!actions[action]) {
      console.error('Invalid action:', action);
    } else {
      console.log(`Button text for action "${action}":`, actions[action]?.text);
    }
  }, [action]);

  async function buyNft(nft) {
    if (!nftContract || !marketplaceContract) {
      console.error('NFT contract or Marketplace contract is not defined.');
      return;
    }

    if (!ethers.isAddress(nftContract.target)) {
      console.error('Invalid NFT contract address:', nftContract.target);
      return;
    }

    if (!ethers.isAddress(marketplaceContract.target)) {
      console.error('Invalid Marketplace contract address:', marketplaceContract.target);
      return;
    }

    if (!nft.marketItemId || !nft.tokenId) {
      console.error('Invalid NFT market item or token ID:', nft.marketItemId, nft.tokenId);
      return;
    }

    const price = parseUnits(nft.price.toString(), 'ether');
    if (typeof price !== 'bigint' && isNaN(price)) {
      console.error('Invalid price');
      return;
    }

    try {
      const transaction = await marketplaceContract.createMarketSale(
        nftContract.target,
        nft.marketItemId,
        { value: price }
      );
      await transaction.wait();
      updateNFT();
    } catch (error) {
      console.error('Error executing buyNft:', error);
    }
  }

  async function cancelNft(nft) {
    if (!nftContract || !nftContract.target) {
      console.error('Invalid or missing NFT contract.');
      return;
    }
    try {
      const tx = await marketplaceContract.cancelMarketItem(nftContract.target, nft.marketItemId);
      await tx.wait();
      updateNFT();
    } catch (err) {
      console.error('Error cancelling NFT:', err);
    }
  }

  async function approveNft(nft) {
    const approveTx = await nftContract.approve(marketplaceContract.target, nft.tokenId);
    await approveTx.wait();
    updateNFT();
    return approveTx;
  }

  async function sellNft(nft) {
    if (!nftContract || !marketplaceContract) {
      console.error('Invalid NFT or Marketplace contract.');
      return;
    }

    let contractAddress;
    try {
      contractAddress = nftContract.getAddress ? await nftContract.getAddress() : nftContract.address;
    } catch (error) {
      console.error('Error getting contract address:', error);
      return;
    }

    if (!ethers.isAddress(contractAddress)) {
      console.error('Invalid NFT contract address:', contractAddress);
      return;
    }

    if (!newPrice || isNaN(newPrice) || newPrice <= 0) {
      setPriceError(true);
      console.error('Invalid price:', newPrice);
      return;
    }
    setPriceError(false);

    try {
      const listingFee = await marketplaceContract.getListingFee();

      // Convert the price to Wei
      const priceInWei = ethers.parseUnits(newPrice.toString(), 'ether');

      const transaction = await marketplaceContract.createMarketItem(
        contractAddress,
        nft.tokenId,
        priceInWei,
        { value: listingFee.toString() }
      );

      await transaction.wait();
      updateNFT();

      console.log('NFT successfully listed for sale');
      return transaction;
    } catch (error) {
      console.error('Error listing NFT for sale:', error);
    }
  }

  console.log('Current action:', action);

  function handleCardImageClick() {
    updateModalNFT(nft);
    toggleModal(true);
  }

  async function onClick(nft) {
    try {
      setIsLoading(true);
      await actions[action].method(nft);
    } catch (error) {
      console.error('Error with onClick:', error);
    } finally {
      setIsLoading(false);
    }
  }
  console.log('Rendering NFTCard:', {
    action,
    actionText: actions[action]?.text,
    isLoading,
    hasWeb3,
  });
  
  console.log("Rendering NFTCard with:");
  console.log("nft:", nft);
  console.log("account:", account);
  console.log("action:", action);
  console.log("actions[action]:", actions[action]);
  console.log('NFT Seller:', nft.seller);
console.log('NFT Owner:', nft.owner);
console.log('NFT Market Approval:', nft.hasMarketApproval);
console.log('NFT Canceled:', nft.canceled);
console.log('NFT Sold:', nft.sold);
// const nftData =  marketplaceContract.getNFTDetails(nft.tokenId);
// console.log('NFT Data:', nftData);
// const isSold =  marketplaceContract.getSoldStatus(nft.tokenId);
// console.log('NFT Sold Status:', isSold);

  return (
    <Card
      className={classes.root}
      raised={isHovered}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardMedia
        className={classes.media}
        alt={name}
        image={image}
        component="img"
        onClick={handleCardImageClick}
      />
      <CardContent className={classes.cardContent}>
        <NFTName name={name} />
        <NFTDescription description={description} />
        <Divider className={classes.firstDivider} />
        <Box className={classes.addressesAndPrice}>
          <div className={classes.addessesContainer}>
            <CardAddresses nft={nft} />
          </div>
          <div className={classes.priceContainer}>
            {action === 'sell' ? (
              <PriceTextField
                listingFee={listingFee}
                error={priceError}
                disabled={isLoading}
                onChange={(e) => setPrice(e.target.value)}
              />
            ) : (
              <NFTPrice nft={nft} />
            )}
          </div>
        </Box>
        <Divider className={classes.lastDivider} />
      </CardContent>
      <CardActions className={classes.cardActions}>
      {hasWeb3 && actions[action].text && (
  <Button size="small" onClick={() => !isLoading && onClick(nft)}>
    {isLoading ? <CircularProgress size="20px" /> : actions[action].text}
  </Button>
)}
      </CardActions>
    </Card>
  );
}
