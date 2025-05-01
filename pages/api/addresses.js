export default function handler(req, res) {
  const network = req.query.network?.toLowerCase();
  console.log("➡️ Requested network:", network);

  if (!network) {
    return res.status(400).json({ error: 'Network parameter is required' });
  }

  const networkKey = network.toUpperCase(); // Normalize casing
  console.log("🔑 Normalized networkKey:", networkKey);

  const marketplace = process.env[`MARKETPLACE_CONTRACT_ADDRESS_${networkKey}`];
  const nft = process.env[`NFT_CONTRACT_ADDRESS_${networkKey}`];

  console.log("📦 marketplace =", marketplace);
  console.log("🎨 nft =", nft);

  if (!marketplace || !nft) {
    return res.status(400).json({ 
      error: `No contract addresses found for network: ${networkKey}. Please check environment variables.` 
    });
  }

  return res.status(200).json({
    marketplaceAddress: marketplace,
    nftAddress: nft
  });
}
