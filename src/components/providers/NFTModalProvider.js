import { createContext, useState, useMemo } from 'react'

const contextDefaultValues = {
  modalNFT: undefined,
  isModalOpen: false,
  updateModalNFT: () => {}, // Renamed for clarity
  toggleModal: () => {} // Renamed for clarity
}

export const NFTModalContext = createContext(contextDefaultValues)

export default function NFTModalProvider({ children }) {
  const [modalNFT, setModalNFT] = useState(contextDefaultValues.modalNFT)
  const [isModalOpen, setIsModalOpen] = useState(contextDefaultValues.isModalOpen)

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    modalNFT,
    isModalOpen,
    updateModalNFT: (newNFT) => setModalNFT(newNFT), // Safe function to update modalNFT
    toggleModal: (state) => setIsModalOpen(state) // Safe function to toggle modal state
  }), [modalNFT, isModalOpen])

  return (
    <NFTModalContext.Provider value={contextValue}>
      {children}
    </NFTModalContext.Provider>
  )
}
