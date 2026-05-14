
import React, { useEffect, useState } from 'react'
import Navbar from '../Navbar/Navbar'
import Login from '../Modal/Login'
import Sell from '../Modal/Sell'
import Card from '../Card/Card'
import { ItemsContext } from '../Context/Item'
import { fetchFromFireStore } from '../Firebase/Firebase'
import Footer from '../Footer/Footer'

const Home = () => {
  const [openModal, setModal] = useState(false)
  const [openModalSell, setModalSell] = useState(false)

  const toggleModal = () => { setModal(!openModal) }
  const toggleModalSell = () => { setModalSell(!openModalSell) }

  const itemsCtx = ItemsContext();
  const { searchQuery, setSearchQuery } = itemsCtx;

  useEffect(() => {
    const getItems = async () => {
      const datas = await fetchFromFireStore();
      itemsCtx?.setItems(datas)
    }
    getItems();
  }, [])

  useEffect(() => {
    console.log('Updated Items:', itemsCtx.items);
  }, [itemsCtx.items])

  // Filter items based on searchQuery across title, category, brand, model, description
  const filteredItems = (itemsCtx.items || []).filter(item => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.brand?.toLowerCase().includes(q) ||
      item.model?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <Navbar toggleModal={toggleModal} toggleModalSell={toggleModalSell} />
      <Login toggleModal={toggleModal} status={openModal} />
      <Sell setItems={(itemsCtx).setItems} toggleModalSell={toggleModalSell} status={openModalSell} />

      {/* No results banner */}
      {searchQuery && filteredItems.length === 0 && (
        <div className="flex flex-col items-center justify-center pt-40 text-center px-4">
          <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <p className="text-gray-500 text-lg font-semibold">No results for "{searchQuery}"</p>
          <p className="text-gray-400 text-sm mt-1">Try different keywords or check the spelling.</p>
          <button
            onClick={() => setSearchQuery('')}
            className="mt-4 px-5 py-2 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: '#002f34' }}
          >
            Clear Search
          </button>
        </div>
      )}

      <Card items={filteredItems} />
      <Footer />
    </div>
  )

}

export default Home
