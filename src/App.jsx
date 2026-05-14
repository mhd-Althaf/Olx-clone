import React from 'react'
import Home from './Components/Pages/Home'
import { Route, Routes } from 'react-router-dom'
import Details from './Components/Details/Details'
import MyAds from './Components/MyAds/MyAds'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Wishlist from './Components/Wishlist/Wishlist'
import SellPage from './Components/Pages/SellPage'


const App = () => {
  return (
    <>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/details' element={<Details />} />
        <Route path='/myads' element={<MyAds />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/sellPage" element={<SellPage />} />
      </Routes>
      <ToastContainer />
    </>
  )
}

export default App
