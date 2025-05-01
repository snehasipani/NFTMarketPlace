const axios = require('axios');
const dotenv = require('dotenv');

// Load .env variables
dotenv.config();

async function testPinataAuth() {
  try {
    const response = await axios.get('https://api.pinata.cloud/data/testAuthentication', {
      headers: {
        pinata_api_key: process.env.PINATA_API_KEY,
        pinata_secret_api_key: process.env.PINATA_SECRET_KEY,
      },
    });

    console.log("✅ Pinata authentication success:", response.data);
  } catch (error) {
    console.error("❌ Pinata authentication failed:", error.response?.data || error.message);
  }
}

testPinataAuth();

