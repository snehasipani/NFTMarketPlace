const hre = require("hardhat");
require("dotenv").config();
const { ethers } = require("hardhat");

const parseEther = ethers.parseEther; // Correct way to access parseEther in v6
const dogsMetadataUrl = 'https://ipfs.io/ipfs/Qma1wY9HLfdWbRr1tDPpVCfbtPPvjnai1rEukuqSxk6PWb';
const techEventMetadataUrl = 'https://ipfs.io/ipfs/QmchRqWmRiHP2uXBGxT7sJJUJChDddHpyApoH94S3VkH42';
const yellowCrownMetadataUrl = 'https://ipfs.io/ipfs/QmVXBCJcDtgtZfx77W86iG5hrJnFjWz1HV7naHAJMArqNT';
const ashleyMetadataUrl = 'https://ipfs.io/ipfs/QmdiA6eywkjMAVGTYRXerSQozLEBA3QpKmAt1E1mKVovhz';
const codeconMetadataUrl = 'https://ipfs.io/ipfs/QmdMbGwGLmC5iNmv1hzRvJQpzrKmKfHjbB34k4e8AfqKay?filename=Codecon%20Tech%20Event';
const webArMetadataUrl = 'https://ipfs.io/ipfs/QmSzFfx3rNqdJwSsrFpfMcxZCncaATsCceaFEr6Lmq3VUz?filename=Showing%20off%20WebAR';
const popArtPotraitUrl = 'https://ipfs.io/ipfs/bafkreih6ihqtdvxj576zqe4k5j6nmsycftiq65t7tuydhh6d4un7hsv2nm';
const popAolorfulAbstractPotraitUrl = 'https://ipfs.io/ipfs/bafkreihpu54dmslnpatpfu7ki2opbqmdczcpiil56f7ca56mic2yy6eihm';
const SurrealFaceStudyUrl = 'https://ipfs.io/ipfs/bafkreietj37zxg4z3vhzbhs4ric3dkhzu6x7nnh73wimaggjj3ytc4zryi';
const CloudConnectUrl = 'https://ipfs.io/ipfs/bafkreibem2bifvw7vibbpfqgxe3curv4cvp7dmydqvyhxonzy4bb7p7cf4'
const  SunsetStreetUrl = 'https://ipfs.io/ipfs/bafkreih5hkhq7weazhtqe2liwvighcwdqqeariiruruxqzd5pt2svjmlim'

async function getMintedTokenId(tx) {
  const receipt = await tx.wait();
  const mintEvent = receipt.logs.find(log => log?.args);
  const tokenId = Number(mintEvent.args[2]);  // tokenId is usually the 3rd arg in ERC721 Mint events
  console.log("Minted Token ID:", tokenId);
  return tokenId;
}

async function getCreatedMarketItemId(tx) {
  const receipt = await tx.wait();
  const marketEvent = receipt.logs.find(log => log?.args);
  const marketItemId = Number(marketEvent.args[0]);  // MarketItem ID is typically the 1st arg
  console.log("Created Market Item ID:", marketItemId);
  return marketItemId;
}

async function setupMarket(marketplaceAddress, nftAddress) {
  const networkName = hre.network.name.toUpperCase();

console.log(`Using network: ${networkName}`);
  marketplaceAddress = marketplaceAddress || process.env[`MARKETPLACE_CONTRACT_ADDRESS_${networkName}`];
  nftAddress = nftAddress || process.env[`NFT_CONTRACT_ADDRESS_${networkName}`];

  console.log("Using Marketplace Contract Address:", marketplaceAddress);
  
  console.log("Using NFT Contract Address:", nftAddress);
  // const marketplaceContract = await hre.ethers.getContractAt('Marketplace', marketplaceAddress);
  // console.log("Marketplace Contract Address:", marketplaceContract.address); 

  const marketplaceContract = await ethers.getContractFactory('Marketplace').then(f => f.attach(marketplaceAddress));
  console.log("Marketplace Contract Address:", await marketplaceContract.getAddress());
  
  const nftContract = await ethers.getContractFactory('NFT').then(f => f.attach(nftAddress));
  const [acc1] = await hre.ethers.getSigners();  // Using only acc1 now
  console.log("Using account:", acc1.address);

  const price = parseEther('0.01');  // Correctly use parseEther here
  console.log("Price for NFTs:", price.toString());
  
  const listingFee = await marketplaceContract.getListingFee();
  console.log("Listing Fee:", listingFee.toString());

  // --- acc1 Mints ---
  console.log("Minting Dogs NFT...");
  const dogsTokenId = await getMintedTokenId(await nftContract.mintToken(dogsMetadataUrl));
  const currentOwner = await nftContract.ownerOf(dogsTokenId);
console.log("Current Owner:", currentOwner);
console.log("Expected Owner:", acc1.address);


  console.log("Minting Tech Event NFT...");
  const techEventTokenId = await getMintedTokenId(await nftContract.mintToken(techEventMetadataUrl));

  console.log("Minting Codecon NFT...");
  const codeconTokenId = await getMintedTokenId(await nftContract.mintToken(codeconMetadataUrl));

  console.log("Minting WebAR NFT...");
  const webArTokenId = await getMintedTokenId(await nftContract.mintToken(webArMetadataUrl));

  
  console.log("Minting PopArt NFT...");
  const popArtPotraitId = await getMintedTokenId(await nftContract.mintToken(popArtPotraitUrl));

  
  console.log("Minting AbstratPop NFT...");
  const popAolorfulAbstractPotraitId = await getMintedTokenId(await nftContract.mintToken(popAolorfulAbstractPotraitUrl));

  
  console.log("Minting SurrealFace NFT...");
  const SurrealFaceStudyId = await getMintedTokenId(await nftContract.mintToken(SurrealFaceStudyUrl));

  
  console.log("Minting CloudConnect NFT...");
  const CloudConnectId = await getMintedTokenId(await nftContract.mintToken(CloudConnectUrl));

  
  console.log("Minting SunsetStreet NFT...");
  const SunsetStreetId = await getMintedTokenId(await nftContract.mintToken(SunsetStreetUrl));

  

  console.log("Listing NFTs on marketplace...");
  await marketplaceContract.createMarketItem(nftAddress, dogsTokenId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, techEventTokenId, price, { value: listingFee });
  const codeconMarketTx = await marketplaceContract.createMarketItem(nftAddress, codeconTokenId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, webArTokenId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, popArtPotraitId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, popAolorfulAbstractPotraitId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, SurrealFaceStudyId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, CloudConnectId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, SunsetStreetId, price, { value: listingFee });

  const codeconItemId = await getCreatedMarketItemId(codeconMarketTx);

  console.log(`${acc1.address} listed tokens. Canceling codecon...`);

  await marketplaceContract.cancelMarketItem(nftAddress, codeconItemId);

  // --- More Transactions by acc1 ---
  console.log("Minting Yellow Crown NFT...");
  const yellowTokenId = await getMintedTokenId(await nftContract.mintToken(yellowCrownMetadataUrl));

  console.log("Minting Ashley NFT...");
  const ashleyTokenId = await getMintedTokenId(await nftContract.mintToken(ashleyMetadataUrl));


  console.log("Listing Yellow Crown , Ashley NFTs");
  await marketplaceContract.createMarketItem(nftAddress, yellowTokenId, price, { value: listingFee });
  await marketplaceContract.createMarketItem(nftAddress, ashleyTokenId, price, { value: listingFee });



  // --- Transactions ---
  console.log("Creating market sale for Yellow Crown NFT...");

// Confirm Listing Price during Market Sale
console.log("Price for Yellow Crown NFT (before sale):", price.toString());
await marketplaceContract.createMarketSale(nftAddress, yellowTokenId, { value: price });


  console.log("Creating market sale for Ashley Crown NFT...");
  await marketplaceContract.createMarketSale(nftAddress, ashleyTokenId, { value: price });

  console.log("NFT Contract Address:", nftAddress);
  console.log("Token ID:", yellowTokenId);
  console.log("Marketplace Address:", await marketplaceContract.getAddress());
  
  console.log("Creating market sale for Dogs NFT...");
  await marketplaceContract.createMarketSale(nftAddress, dogsTokenId, { value: price });


  // console.log("Creating market sale for WebAR NFT...");
  // await marketplaceContract.createMarketSale(nftAddress, webArTokenId, { value: price });

  console.log("Market setup complete.");
}

async function main() {
  if (process.env.IS_RUNNING) return;
  await setupMarket();
}

main()
  .then(() => process.exit(0))
  .catch(err => {
    console.error("Error in setupMarket:", err);
    process.exit(1);
  });
