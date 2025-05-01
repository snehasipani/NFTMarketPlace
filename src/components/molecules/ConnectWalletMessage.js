import PageMessageBox from './PageMessageBox'
import { ethers } from 'ethers'
import { useState } from 'react'

export default function ConnectWalletMessage() {
  const [userAddress, setUserAddress] = useState(null)
  const [error, setError] = useState(null)

  const handleConnectWallet = async () => {
    if (window.ethereum) {
      try {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
        
        // Create an ethers provider and signer
        const provider = new ethers.providers.Web3Provider(window.ethereum)
        const signer = provider.getSigner()
        const address = await signer.getAddress()

        console.log('Connected wallet address:', address)
        setUserAddress(address)
      } catch (error) {
        console.error('Failed to connect wallet:', error)
        setError('Failed to connect wallet. Please try again or check your MetaMask settings.')
      }
    } else {
      console.log('Please install MetaMask or another Ethereum wallet')
      setError('MetaMask is not installed. Please install MetaMask to continue.')
    }
  }

  return (
    <div>
      <PageMessageBox
        text="Please connect your wallet to view this page"
        actionText="Connect Wallet"
        onAction={handleConnectWallet}
      />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {userAddress && <p>Connected: {userAddress}</p>}
    </div>
  )
}
