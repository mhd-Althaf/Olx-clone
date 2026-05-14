import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { ItemsContext } from '../Context/Item'
import Navbar from '../Navbar/Navbar'
import Login from '../Modal/Login'
import Sell from '../Modal/Sell'
import { UserAuth } from '../Context/Auth'
import { doc, setDoc, deleteDoc } from 'firebase/firestore'
import { fireStore } from '../Firebase/Firebase'
import { toast } from 'react-toastify'

/* ─────────────────────────────────────────────────────
   ImageSlider  –  fully self-contained, professional
───────────────────────────────────────────────────── */
const ImageSlider = ({ slides, wishlistBtn }) => {
    const [idx, setIdx]         = useState(0)
    const [dragging, setDragging] = useState(false)
    const [dragStart, setDragStart] = useState(0)
    const [dragDelta, setDragDelta] = useState(0)
    const trackRef = useRef(null)

    const count = slides.length

    const goTo = useCallback((n) => {
        setIdx(((n % count) + count) % count)
        setDragDelta(0)
    }, [count])

    const prev = useCallback(() => goTo(idx - 1), [idx, goTo])
    const next = useCallback(() => goTo(idx + 1), [idx, goTo])

    /* Keyboard navigation */
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'ArrowLeft')  prev()
            if (e.key === 'ArrowRight') next()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [prev, next])

    /* ── Pointer / touch drag ── */
    const onPointerDown = (e) => {
        setDragging(true)
        setDragStart(e.clientX ?? e.touches?.[0]?.clientX)
        setDragDelta(0)
        trackRef.current?.setPointerCapture?.(e.pointerId)
    }
    const onPointerMove = (e) => {
        if (!dragging) return
        const x = e.clientX ?? e.touches?.[0]?.clientX
        setDragDelta(x - dragStart)
    }
    const onPointerUp = () => {
        if (Math.abs(dragDelta) > 50) {
            dragDelta < 0 ? next() : prev()
        } else {
            setDragDelta(0)
        }
        setDragging(false)
    }

    if (count === 0) {
        return (
            <div className="w-full flex items-center justify-center bg-gray-100 rounded-xl" style={{ height: 420 }}>
                <p className="text-gray-400 text-sm">No image available</p>
            </div>
        )
    }

    const trackStyle = {
        display: 'flex',
        width: `${count * 100}%`,
        transform: `translateX(calc(-${idx * (100 / count)}% + ${dragDelta}px))`,
        transition: dragging ? 'none' : 'transform 0.38s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        userSelect: 'none',
        cursor: dragging ? 'grabbing' : 'grab',
    }

    return (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden select-none">
            {/* ── Main viewport ── */}
            <div
                className="relative overflow-hidden"
                style={{ height: 420 }}
                ref={trackRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                onTouchStart={onPointerDown}
                onTouchMove={onPointerMove}
                onTouchEnd={onPointerUp}
            >
                {/* Slide track */}
                <div style={trackStyle}>
                    {slides.map((src, i) => (
                        <div key={i} style={{ width: `${100 / count}%`, flexShrink: 0, height: 420 }}>
                            <img
                                src={src}
                                alt={`Photo ${i + 1}`}
                                draggable={false}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                            />
                        </div>
                    ))}
                </div>

                {/* ── Prev button ── */}
                {count > 1 && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); prev() }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform duration-150"
                        aria-label="Previous"
                    >
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                )}

                {/* ── Next button ── */}
                {count > 1 && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); next() }}
                        className="absolute right-14 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform duration-150"
                        aria-label="Next"
                    >
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                )}

                {/* ── Wishlist heart (top-right) ── */}
                <div className="absolute top-3 right-3 z-10">
                    {wishlistBtn}
                </div>

                {/* ── Dot indicators ── */}
                {count > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => goTo(i)}
                                className={`h-2 rounded-full transition-all duration-200 ${i === idx ? 'bg-white w-5' : 'bg-white bg-opacity-55 w-2'}`}
                            />
                        ))}
                    </div>
                )}

                {/* ── Counter badge ── */}
                {count > 1 && (
                    <span className="absolute bottom-3 right-3 z-10 bg-black bg-opacity-50 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                        {idx + 1} / {count}
                    </span>
                )}
            </div>

            {/* ── Thumbnail strip (only when > 1 image) ── */}
            {count > 1 && (
                <div className="flex gap-2 px-3 py-2 overflow-x-auto bg-gray-50">
                    {slides.map((src, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => goTo(i)}
                            className={`flex-shrink-0 w-14 h-14 rounded-md overflow-hidden border-2 transition-all duration-150 ${i === idx ? 'border-blue-500 scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}
                        >
                            <img src={src} alt="" draggable={false} className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

/* ─────────────────────────────────────────────────────
   Details page
───────────────────────────────────────────────────── */
const Details = () => {
    const location = useLocation()
    const { item } = location.state || {}

    const [openModal, setModal]       = useState(false)
    const [openModalSell, setModalSell] = useState(false)
    const [contacted, setContacted]   = useState(false)

    const itemsCtx = ItemsContext()
    const { wishlist, setWishlist } = itemsCtx
    const { user } = UserAuth()

    const toggleModal    = () => setModal(!openModal)
    const toggleModalSell = () => setModalSell(!openModalSell)

    /* ── Build slides: prefer imageUrls[], fall back to imageUrl ── */
    const slides = (() => {
        if (item?.imageUrls?.length) return item.imageUrls.filter(Boolean)
        if (item?.imageUrl)          return [item.imageUrl]
        return []
    })()

    /* ── Wishlist ── */
    const isWishlisted = wishlist?.some(w => w.id === item?.id)
    const toggleWishlist = async () => {
        if (!user) { toggleModal(); return }
        try {
            if (isWishlisted) {
                await deleteDoc(doc(fireStore, 'users', user.uid, 'wishlist', item.id))
                setWishlist(prev => prev.filter(w => w.id !== item.id))
                toast.info('Removed from wishlist')
            } else {
                await setDoc(doc(fireStore, 'users', user.uid, 'wishlist', item.id), item)
                setWishlist(prev => [...prev, item])
                toast.success('Added to wishlist ❤️')
            }
        } catch (err) {
            console.error(err)
            toast.error('Failed to update wishlist')
        }
    }

    const HeartButton = (
        <button
            onClick={toggleWishlist}
            className="bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform duration-150"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            {isWishlisted ? (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="#e53935">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
            ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
            )}
        </button>
    )

    return (
        <div style={{ backgroundColor: '#f2f4f5', minHeight: '100vh' }}>
            <Navbar toggleModalSell={toggleModalSell} toggleModal={toggleModal} />
            <Login toggleModal={toggleModal} status={openModal} />

            <div className="max-w-6xl mx-auto px-4 py-6">

                {/* Breadcrumb */}
                <p className="text-xs text-gray-500 mb-4">
                    Home &rsaquo; {item?.category || 'All Categories'} &rsaquo; <span className="text-gray-700">{item?.title}</span>
                </p>

                <div className="flex flex-col lg:flex-row gap-6">

                    {/* ── LEFT COLUMN ── */}
                    <div className="flex-1 flex flex-col gap-4">

                        {/* Image Slider */}
                        <ImageSlider slides={slides} wishlistBtn={HeartButton} />

                        {/* Details Card */}
                        <div className="bg-white rounded-xl shadow-sm p-5">
                            <h2 className="text-base font-bold text-gray-800 mb-4 border-b pb-2">Details</h2>
                            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                                {[
                                    ['Category',  item?.category],
                                    ['Condition', item?.condition],
                                    ['Brand',     item?.brand],
                                    ['Model',     item?.model],
                                    ['Year',      item?.year],
                                    ['Location',  item?.location],
                                ].map(([label, val]) => (
                                    <div key={label}>
                                        <p className="text-gray-500 text-xs uppercase tracking-wide mb-0.5">{label}</p>
                                        <p className="font-semibold text-gray-800">{val || '—'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description Card */}
                        <div className="bg-white rounded-xl shadow-sm p-5">
                            <h2 className="text-base font-bold text-gray-800 mb-3 border-b pb-2">Description</h2>
                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                {item?.description || 'No description provided.'}
                            </p>
                        </div>

                        {/* Posted on */}
                        <p className="text-xs text-gray-400 px-1">
                            Posted on: {item?.createAt || item?.createdAt || 'N/A'}
                        </p>
                    </div>

                    {/* ── RIGHT COLUMN ── */}
                    <div className="w-full lg:w-80 flex flex-col gap-4">

                        {/* Price Card */}
                        <div className="bg-white rounded-xl shadow-sm p-5">
                            <p className="text-2xl font-bold text-gray-900">₹ {Number(item?.price || 0).toLocaleString('en-IN')}</p>
                            <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full">
                                {item?.category}
                            </span>
                            <h1 className="mt-3 text-lg font-bold text-gray-800 leading-snug">{item?.title}</h1>
                        </div>

                        {/* Seller Card */}
                        <div className="bg-white rounded-xl shadow-sm p-5">
                            <h2 className="text-base font-bold text-gray-800 mb-4 border-b pb-2">Seller Information</h2>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0" style={{ backgroundColor: '#002f34' }}>
                                    {item?.userName?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800 capitalize">{item?.userName || 'Anonymous'}</p>
                                    <p className="text-xs text-gray-400">Member since {new Date().getFullYear()}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setContacted(true)}
                                className="w-full py-3 rounded-lg font-semibold text-sm transition-all duration-200"
                                style={{
                                    backgroundColor: contacted ? '#e8f5e9' : '#002f34',
                                    color: contacted ? '#2e7d32' : '#fff',
                                    border: contacted ? '2px solid #2e7d32' : 'none'
                                }}
                            >
                                {contacted ? '✓ Seller Contacted' : 'Chat with Seller'}
                            </button>
                        </div>

                        {/* Wishlist quick-action */}
                        <button
                            onClick={toggleWishlist}
                            className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3 w-full hover:shadow-md transition text-left"
                        >
                            {isWishlisted ? (
                                <>
                                    <svg viewBox="0 0 24 24" width="22" height="22" fill="#e53935">
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    </svg>
                                    <span className="text-sm font-semibold text-red-500">Remove from Wishlist</span>
                                </>
                            ) : (
                                <>
                                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                    </svg>
                                    <span className="text-sm font-semibold text-gray-600">Add to Wishlist</span>
                                </>
                            )}
                        </button>

                        {/* Safety Tips Card */}
                        <div className="bg-white rounded-xl shadow-sm p-5 border-l-4" style={{ borderLeftColor: '#002f34' }}>
                            <h3 className="text-sm font-bold text-gray-800 mb-2">Safety Tips</h3>
                            <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
                                <li>Meet seller at a safe, public place.</li>
                                <li>Check the item before buying.</li>
                                <li>Pay only after collecting.</li>
                                <li>Never share financial information.</li>
                            </ul>
                        </div>

                    </div>
                </div>
            </div>

            <Sell setItems={itemsCtx.setItems} toggleModalSell={toggleModalSell} status={openModalSell} />
        </div>
    )
}

export default Details
