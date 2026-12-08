// import axios from 'axios';
// import fs from 'fs';
// import nextConnect from 'next-connect';
// import FormData from 'form-data';
// import dotenv from 'dotenv';
// dotenv.config();
// import { parseMultipartForm } from './middleware/middleware';
// const pinataBaseUrl = 'https://api.pinata.cloud';

// const handler = nextConnect();

// // Use middleware to parse the form data ONCE
// handler.use(parseMultipartForm);
// export const config = {
//   api: {
//     bodyParser: false,
//   },
// };

// handler.post(async (req, res) => {
//   try {
//     console.log("Received upload request");
    
//     if (!req.files || !req.files.file) {
//       return res.status(400).json({ error: 'No file uploaded' });
//     }

//     const file = Array.isArray(req.files.file) ? req.files.file[0] : req.files.file;
//     console.log("File received:", file.originalFilename || file.originalFileName);
    
//     const fileUrl = await uploadFileToIPFS(file);

//     const metadata = {
//       name: req.body.name ? req.body.name[0] : 'Untitled',
//       description: req.body.description ? req.body.description[0] : '',
//       image: fileUrl,
//     };

//     const metadataUrl = await uploadJsonToIPFS(metadata, metadata.name);

//     return res.status(200).json({ url: metadataUrl });
//   } catch (error) {
//     console.error('Upload error:', error.message);
//     res.status(500).json({ error: 'Upload failed: ' + error.message });
//   }
// });

// async function uploadFileToIPFS(file) {
//   const formData = new FormData();
  
//   // Use the buffer instead of creating a read stream if available
//   if (file.buffer) {
//     formData.append('file', file.buffer, file.originalFilename || file.originalFileName);
//   } else if (file.path) {
//     formData.append('file', fs.createReadStream(file.path), file.originalFilename || file.originalFileName);
//   } else {
//     throw new Error('Invalid file data');
//   }

//   try {
//     // Make sure environment variable names are consistent
//     const apiKey = process.env.PINATA_API_KEY;
//     const secretKey = process.env.PINATA_SECRET_KEY;
    
//     if (!apiKey || !secretKey) {
//       throw new Error('Pinata credentials are missing');
//     }
    
//     const { data: responseData } = await axios.post(
//       'https://api.pinata.cloud/pinning/pinFileToIPFS',
//       formData,
//       {
//         headers: {
//           ...formData.getHeaders(),
//           pinata_api_key: apiKey,
//           pinata_secret_api_key: secretKey,
//         },
//       }
//     );
    
//     console.log('File uploaded successfully to IPFS with hash:', responseData.IpfsHash);
//     const url = `https://ipfs.io/ipfs/${responseData.IpfsHash}`;
//     return url;
//   } catch (error) {
//     console.error('File upload failed:', error.response?.data || error.message);
//     throw error;
//   }
// }

// async function uploadJsonToIPFS(json, fileName) {
//   try {
//     const { data: responseData } = await axios.post(
//       `${pinataBaseUrl}/pinning/pinJSONToIPFS`,
//       json,
//       {
//         headers: {
//           pinata_api_key: process.env.PINATA_API_KEY,
//           pinata_secret_api_key: process.env.PINATA_SECRET_KEY,
//         },
//       }
//     );
//     const url = `https://ipfs.io/ipfs/${responseData.IpfsHash}`;
//     return url;
//   } catch (error) {
//     console.error('JSON upload failed:', error.response?.data || error.message);
//     throw error;
//   }
// }

// export default handler; 

import axios from 'axios'
import fs from 'fs'
import middleware from './middleware/middleware'
import nextConnect from 'next-connect'
import FormData from 'form-data'

const pinataBaseUrl = 'https://api.pinata.cloud'

const handler = nextConnect()
handler.use(middleware)

export const config = {
  api: {
    bodyParser: false
  }
}

handler.post(async function handlePost ({ body, files }, response) {
  try {
    const fileUrl = await uploadFileToIPFS(files.file[0])
    const metadata = {
      name: body.name[0],
      description: body.description[0],
      image: fileUrl
    }

    const metadaUrl = await uploadJsonToIPFS(metadata, body.name[0])
    return response.status(200).json({
      url: metadaUrl
    })
  } catch (error) {
    console.log('Error uploading file: ', error)
  }
})

async function uploadFileToIPFS (data) {
  const formData = new FormData()
  formData.append('file', fs.createReadStream(data.path), data.originalFileName)

  try {
    const { data: responseData } = await axios.post(`${pinataBaseUrl}/pinning/pinFileToIPFS`, formData, {
      headers: {
        'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
        pinata_api_key: process.env.PINATA_API_KEY,
        pinata_secret_api_key: process.env.PINATA_SECRET_KEY
      }
    })
    const url = `https://ipfs.io/ipfs/${responseData.IpfsHash}?filename=${data.originalFilename}`
    return url
  } catch (error) {
    console.log(error)
  }
}
async function uploadJsonToIPFS (json, fileName) {
  try {
    const { data: responseData } = await axios.post(`${pinataBaseUrl}/pinning/pinJSONToIPFS`, json, {
      headers: {
        pinata_api_key: process.env.PINATA_API_KEY,
        pinata_secret_api_key: process.env.PINATA_SECRET_KEY
      }
    })
    const url = `https://ipfs.io/ipfs/${responseData.IpfsHash}?filename=${fileName}`
    return url
  } catch (error) {
    console.log(error.response.data)
  }
}

export default handler