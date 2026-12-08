import NavItem from './NavItem';
import { shortenAddress } from '../../utils/format';

const chains = {
  sepolia: {
    explorers: [
      { url: 'https://sepolia.etherscan.io' }
    ]
  },
  localhost: {
    explorers: [
      { url: 'http://localhost:8545' } // You can adjust this URL if needed
    ]
  }
};

export default function ConnectedAccountAddress({ account, chain = 'localhost' }) {
  const explorerUrl = chains[chain]?.explorers[0].url || '#';
  const accountUrl = `${explorerUrl}/address/${account}`;
  
  return (
    <NavItem
      title={shortenAddress(account)}
      href={accountUrl}
      openNewTab={true}
    />
  );
}
