const { expect } = require('chai')
const { ethers } = require('hardhat')
const { BigNumber } = require('ethers')

describe('NFT', function () {
  let nftContract
  let account1
  const marketplaceAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3' // Mock address

  beforeEach(async () => {
    [account1] = await ethers.getSigners()
    const NFT = await ethers.getContractFactory('NFT')
    nftContract = await NFT.deploy(marketplaceAddress)
    await nftContract.deployed()
  })

  it("increases token's id after each mint", async function () {
    await expect(nftContract.mintToken(''))
      .to.emit(nftContract, 'TokenMinted')
      .withArgs(1, '', marketplaceAddress)

    await expect(nftContract.mintToken(''))
      .to.emit(nftContract, 'TokenMinted')
      .withArgs(2, '', marketplaceAddress)
  })

  it('gets token ids owned by msg.sender', async function () {
    await nftContract.mintToken('')
    await nftContract.mintToken('')
    await nftContract.mintToken('')
    await nftContract.transferFrom(account1.address, marketplaceAddress, 2) // Send one token away

    const ownedTokens = await nftContract.getTokensOwnedByMe()
    expect(ownedTokens).to.have.length(2)
    expect(ownedTokens).to.eql([
      BigNumber.from(1),
      BigNumber.from(3)
    ])
  })

  it('gets token ids created by msg.sender', async function () {
    await nftContract.mintToken('')
    await nftContract.mintToken('')
    const createdTokens = await nftContract.getTokensCreatedByMe()

    expect(createdTokens).to.have.length(2)
    expect(createdTokens).to.eql([
      BigNumber.from(1),
      BigNumber.from(2)
    ])
  })

  it('gets token creator by id', async function () {
    await nftContract.mintToken('')
    const creator = await nftContract.getTokenCreatorById(1)
    expect(creator).to.eql(account1.address)
  })

  it('reverts when getting creator for nonexistent token id', async function () {
    await expect(nftContract.getTokenCreatorById(99))
      .to.be.revertedWith('ERC721: invalid token ID') // or your contract's revert message
  })
})
