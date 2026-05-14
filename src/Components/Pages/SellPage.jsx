import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../Navbar/Navbar'
import Login from '../Modal/Login'
import { UserAuth } from '../Context/Auth'
import { addDoc, collection } from 'firebase/firestore'
import { fetchFromFireStore, fireStore } from '../Firebase/Firebase'
import { ItemsContext } from '../Context/Item'
import { toast } from 'react-toastify'
import loading from '../../assets/loading.gif'

const MAX_PHOTOS = 20

const CATEGORIES = [
    'Cars', 'Motorcycles', 'Mobile Phones',
    'For Sale: Houses & Apartments', 'Scooters',
    'Commercial & Other Vehicles', 'Electronics & Appliances',
    'Furniture', 'Fashion', 'Books, Sports & Hobbies', 'Pets', 'Services'
]

const CONDITIONS = ['Brand New', 'Like New', 'Lightly Used', 'Well Used', 'For Parts']

/* ── Reusable floating-label field ── */
const Field = ({ id, label, required, children }) => (
    <div className="relative w-full">
        {children}
        <label
            htmlFor={id}
            className="absolute pl-1 pr-1 left-3 top-0 bg-white text-xs text-gray-500 font-medium pointer-events-none"
        >
            {label}{required && ' *'}
        </label>
    </div>
)

const inputCls = "w-full border-2 border-gray-300 rounded-lg px-3 pt-5 pb-2 text-sm focus:outline-none focus:border-blue-500 bg-white transition-colors"
const selectCls = "w-full border-2 border-gray-300 rounded-lg px-3 pt-5 pb-2 text-sm focus:outline-none focus:border-blue-500 bg-white appearance-none transition-colors"

const SellPage = () => {
    const navigate = useNavigate()
    const auth = UserAuth()
    const itemsCtx = ItemsContext()
    const fileInputRef = useRef(null)

    const [openModal, setModal] = useState(false)
    const toggleModal = () => setModal(p => !p)

    /* form state */
    const [title, setTitle] = useState('')
    const [category, setCategory] = useState('')
    const [price, setPrice] = useState('')
    const [location, setLocation] = useState('')
    const [condition, setCondition] = useState('')
    const [brand, setBrand] = useState('')
    const [model, setModel] = useState('')
    const [year, setYear] = useState('')
    const [description, setDescription] = useState('')
    const [images, setImages] = useState([])   // array of File objects
    const [submitting, setSubmitting] = useState(false)

    /* ── photo handling ── */
    const handleAddImages = (e) => {
        const files = Array.from(e.target.files || [])
        setImages(prev => {
            const combined = [...prev, ...files]
            if (combined.length > MAX_PHOTOS) {
                toast.warning(`Maximum ${MAX_PHOTOS} photos allowed.`)
                return combined.slice(0, MAX_PHOTOS)
            }
            return combined
        })
        // reset so same file can be picked again
        e.target.value = ''
    }

    const removeImage = (idx) => setImages(prev => prev.filter((_, i) => i !== idx))

    /* ── submit ── */
    const readAsDataUrl = (file) =>
        new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result)
            reader.onerror = reject
            reader.readAsDataURL(file)
        })

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!auth?.user) {
            toast.warning('Please login to continue')
            toggleModal()
            return
        }

        if (!title.trim() || !category || !price || !description.trim()) {
            toast.error('Title, Category, Price and Description are required.')
            return
        }

        setSubmitting(true)
        try {
            // read first image as data-url (primary image)
            let imageUrl = ''
            if (images.length > 0) {
                imageUrl = await readAsDataUrl(images[0])
                localStorage.setItem(`image_${images[0].name}`, imageUrl)
            }

            await addDoc(collection(fireStore, 'products'), {
                title: title.trim(),
                category,
                price,
                location: location.trim(),
                condition,
                brand: brand.trim(),
                model: model.trim(),
                year: year.trim(),
                description: description.trim(),
                imageUrl,
                userId: auth.user.uid,
                userName: auth.user.displayName || 'Anonymous',
                createAt: new Date().toDateString(),
            })

            const datas = await fetchFromFireStore()
            itemsCtx?.setItems(datas)
            toast.success('Ad posted successfully!')
            navigate('/')
        } catch (err) {
            console.error(err)
            toast.error('Failed to post the ad. Try again.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div style={{ backgroundColor: '#f2f4f5', minHeight: '100vh' }}>
            {/* Navbar — no sell modal needed on this page */}
            <Navbar toggleModal={toggleModal} toggleModalSell={() => {}} />
            <Login toggleModal={toggleModal} status={openModal} />

            <div className="max-w-3xl mx-auto px-4 pt-28 pb-16">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Post your Ad</h1>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">

                    {/* ── PHOTOS ── */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <p className="text-sm font-bold text-blue-600 mb-1">
                            Images <span className="text-gray-400 font-normal">(Max {MAX_PHOTOS})</span>
                        </p>
                        <p className="text-xs text-gray-400 mb-4">
                            {images.length}/{MAX_PHOTOS} photos added. First photo will be the cover image.
                        </p>

                        <div className="flex flex-wrap gap-3">
                            {/* Existing previews */}
                            {images.map((file, idx) => (
                                <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-gray-200 group">
                                    <img
                                        src={URL.createObjectURL(file)}
                                        alt=""
                                        className="w-full h-full object-cover"
                                    />
                                    {idx === 0 && (
                                        <span className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-[10px] text-center py-0.5">
                                            Cover
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}

                            {/* Add more button */}
                            {images.length < MAX_PHOTOS && (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                                >
                                    <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <span className="text-xs text-gray-400">Add Image</span>
                                </button>
                            )}
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleAddImages}
                        />
                    </div>

                    {/* ── MAIN DETAILS ── */}
                    <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col gap-5">
                        <p className="text-sm font-bold text-gray-700 -mb-2">Ad Details</p>

                        {/* Row: Title + Category */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field id="sp-title" label="Title" required>
                                <input
                                    id="sp-title"
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="Enter product title"
                                    className={inputCls}
                                />
                            </Field>

                            <Field id="sp-category" label="Category" required>
                                <select
                                    id="sp-category"
                                    value={category}
                                    onChange={e => setCategory(e.target.value)}
                                    className={selectCls}
                                >
                                    <option value="">Select Category</option>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </span>
                            </Field>
                        </div>

                        {/* Row: Price + Location */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field id="sp-price" label="Price (₹)" required>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm mt-1">₹</span>
                                    <input
                                        id="sp-price"
                                        type="number"
                                        min="0"
                                        value={price}
                                        onChange={e => setPrice(e.target.value)}
                                        placeholder="Enter price"
                                        className={inputCls + ' pl-7'}
                                    />
                                </div>
                            </Field>

                            <Field id="sp-location" label="Location" required>
                                <input
                                    id="sp-location"
                                    type="text"
                                    value={location}
                                    onChange={e => setLocation(e.target.value)}
                                    placeholder="Enter location"
                                    className={inputCls}
                                />
                            </Field>
                        </div>

                        {/* Row: Condition + Brand */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field id="sp-condition" label="Condition">
                                <select
                                    id="sp-condition"
                                    value={condition}
                                    onChange={e => setCondition(e.target.value)}
                                    className={selectCls}
                                >
                                    <option value="">Select Condition</option>
                                    {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </span>
                            </Field>

                            <Field id="sp-brand" label="Brand">
                                <input
                                    id="sp-brand"
                                    type="text"
                                    value={brand}
                                    onChange={e => setBrand(e.target.value)}
                                    placeholder="Enter brand"
                                    className={inputCls}
                                />
                            </Field>
                        </div>

                        {/* Row: Model + Year */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field id="sp-model" label="Model">
                                <input
                                    id="sp-model"
                                    type="text"
                                    value={model}
                                    onChange={e => setModel(e.target.value)}
                                    placeholder="Enter model"
                                    className={inputCls}
                                />
                            </Field>

                            <Field id="sp-year" label="Year">
                                <input
                                    id="sp-year"
                                    type="number"
                                    min="1900"
                                    max={new Date().getFullYear()}
                                    value={year}
                                    onChange={e => setYear(e.target.value)}
                                    placeholder="Enter year"
                                    className={inputCls}
                                />
                            </Field>
                        </div>

                        {/* Description */}
                        <Field id="sp-description" label="Description" required>
                            <textarea
                                id="sp-description"
                                rows={5}
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Describe your product..."
                                className={inputCls + ' resize-none'}
                            />
                        </Field>
                    </div>

                    {/* ── SUBMIT ── */}
                    <div className="flex justify-end">
                        {submitting ? (
                            <div className="flex items-center justify-center h-12 w-36">
                                <img src={loading} alt="loading" className="h-10" />
                            </div>
                        ) : (
                            <button
                                type="submit"
                                className="px-10 py-3 rounded-lg text-white font-semibold text-sm shadow-md hover:opacity-90 transition-opacity"
                                style={{ backgroundColor: '#002f34' }}
                            >
                                Post Ad
                            </button>
                        )}
                    </div>

                </form>
            </div>
        </div>
    )
}

export default SellPage
