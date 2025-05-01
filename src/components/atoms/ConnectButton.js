import { useContext, useEffect, useState } from 'react' 
import { Button, CircularProgress } from '@mui/material'
import { Web3Context } from '../providers/Web3Provider'

export default function ConnectButton () {
  const { connectWallet, hasWeb3, account } = useContext(Web3Context)
  const [hasMetaMask, setHasMetaMask] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setHasMetaMask(typeof window !== 'undefined' && typeof window.ethereum !== 'undefined')
  }, [])

  const onClick = async () => {
    if (hasMetaMask) {
      try {
        setLoading(true)
        await connectWallet()
      } catch (err) {
        console.error("Failed to connect:", err)
      } finally {
        setLoading(false)
      }
    } else {
      window.open('https://metamask.io/', '_blank')
    }
  }

  if (hasWeb3 && account) {
    return (
      <Button color="inherit" disabled>
        Connected: {account.slice(0, 6)}...{account.slice(-4)}
      </Button>
    )
  }

  return (
    <>
      <Button color="inherit" onClick={onClick} disabled={loading}>
        {loading ? <CircularProgress size={20} /> : hasMetaMask ? 'Connect Wallet' : 'Install MetaMask'}
      </Button>

      {/* Debugging Button */}
      <button
        onClick={async () => {
          const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
          console.log("Connected accounts:", accounts)
        }}
        style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
      >
        Force Connect
      </button>
    </>
  )
}
