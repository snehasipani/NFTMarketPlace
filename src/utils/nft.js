import axios from 'axios';
import { formatUnits } from 'ethers';
import { ethers } from "ethers";
import { BrowserProvider } from 'ethers';
// Function to get metadata by tokenId
export async function getTokenMetadataByTokenId(nftContract, tokenId) {
  try {
    // Check if the token exists by using ownerOf
    const owner = await nftContract.ownerOf(tokenId);
    if (owner === "0x0000000000000000000000000000000000000000") {
      throw new Error("Token does not exist.");
    }

    // Retrieve the token URI
    const tokenUri = await nftContract.tokenURI(tokenId);
    
    // Fetch the metadata using the token URI
    const { data: metadata } = await axios.get(tokenUri);
    if (!metadata || !metadata.image || !metadata.name) {
      throw new Error("Metadata is missing essential fields.");
    }

    return metadata;
  } catch (error) {
    console.error("Error:", error.message);
    throw new Error("Unable to fetch token metadata.");
  }
}

export function mapAvailableMarketItems(nftContract) {
  return async (marketItem) => {
    const metadata = await getTokenMetadataByTokenId(nftContract, marketItem.tokenId);
    return mapMarketItem(marketItem, metadata);
  };
}

export function mapCreatedAndOwnedTokenIdsAsMarketItems(marketplaceContract, nftContract, account) {
  return async (tokenId) => {
    const metadata = await getTokenMetadataByTokenId(nftContract, tokenId);
    const approveAddress = await nftContract.getApproved(tokenId);
    const hasMarketApproval = approveAddress === marketplaceContract.address;
    const [foundMarketItem, hasFound] = await marketplaceContract.getLatestMarketItemByTokenId(tokenId);
    const marketItem = hasFound ? foundMarketItem : {};
    return mapMarketItem(marketItem, metadata, tokenId, account, hasMarketApproval);
  };
}

export function mapMarketItem(marketItem = {}, metadata, tokenId, account, hasMarketApproval) {
  return {
    price: marketItem.price ? formatUnits(marketItem.price, 'ether') : undefined,
    tokenId: marketItem.tokenId || tokenId,
    marketItemId: marketItem.marketItemId || undefined,
    creator: marketItem.creator || account,
    seller: marketItem.seller || undefined,
    owner: marketItem.owner || account,
    sold: marketItem.sold || false,
    canceled: marketItem.canceled || false,
    image: metadata?.image,
    name: metadata?.name,
    description: metadata?.description,
    hasMarketApproval: hasMarketApproval || false,
  };
}



export async function getUniqueOwnedAndCreatedTokenIds(nftContract) {
  if (!nftContract || typeof window === 'undefined' || !window.ethereum) {
    console.error("❌ NFT contract or Ethereum provider is not available");
    return [];
  }

  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const userAddress = await signer.getAddress();
    if (userAddress === ethers.ZeroAddress) {
      console.error("❌ Invalid user address (zero address)");
      return [];
    }

    const nftWithSigner = nftContract.connect(signer); // ✅ signer-connected

    const createdIds = await nftWithSigner.getTokensCreatedByMe();
    const ownedIds = await nftWithSigner.getTokensOwnedByMe(); // ✅ now msg.sender = signer

    const validCreatedIds = createdIds.filter(id => id != null);
    const validOwnedIds = ownedIds.filter(id => id != null);

    const combined = [...validCreatedIds, ...validOwnedIds];
    const uniqueTokenMap = new Map();

    for (const id of combined) {
      uniqueTokenMap.set(id.toString(), id); // or id._hex if using BigNumber
    }

    return Array.from(uniqueTokenMap.values());
  } catch (err) {
    console.error("❌ Failed to fetch created/owned token IDs:", err);
    return [];
  }
}

export async function fetchAvailableItems(marketplaceContract, nftContract, page = 1, itemsPerPage = 10) {
  try {
    if (!marketplaceContract || !nftContract) {
      console.error("Marketplace or NFT contract is not defined");
      return [];
    }

    const rawItems = await marketplaceContract.fetchAvailableMarketItems(page, itemsPerPage);
    const mappedItems = await Promise.all(
      rawItems.map(mapAvailableMarketItems(nftContract))
    );

    return mappedItems;
  } catch (error) {
    console.error("❌ Error fetching available items:", error);
    return [];
  }
}
