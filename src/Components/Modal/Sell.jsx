import { Modal, ModalBody } from 'flowbite-react'
import React, { useState } from 'react'
import { UserAuth } from '../Context/Auth'
import { addDoc, collection } from 'firebase/firestore'
import { fetchFromFireStore, fireStore } from '../Firebase/Firebase'
import { toast } from 'react-toastify'
import fileUpload from '../../assets/fileUpload.svg'
import loading from '../../assets/loading.gif'
import close from '../../assets/close.svg'

const Sell = (props) => {

    const { toggleModalSell, status, setItems } = props

    const [title, setTitle] = useState('')
    const [category, setCategory] = useState('')
    const [price, setPrice] = useState('')
    const [description, setDescription] = useState('')

    const [image, setImage] = useState(null)

    const [submitting, setSubmitting] = useState(false)

    const auth = UserAuth()  //  

    const handleImageUpload = (event) => {
        if (event.target.files) setImage(event.target.files[0])
    }



    const handleSubmit = async (event) => {

        event.preventDefault()

        if (!auth?.user) {
            toast.warning('Please Login to continue');
            return
        }

        setSubmitting(true)

        const readImageAsDataUrl = (file) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const imageUrl = reader.result
                    localStorage.setItem(`image_${file.name}`, imageUrl)
                    resolve(imageUrl)
                }

                reader.onerror = reject
                reader.readAsDataURL(file)

            })
        }

        let imageUrl = ''
        if (image) {
            try {
                imageUrl = await readImageAsDataUrl(image)
            } catch (error) {
                console.log(error)
                toast.error('Failed to read image')
                return;
            }
        }
        const trimmedTitle = title.trim();
        const trimmedCategory = category.trim()
        const trimmedPrice = price.trim();
        const trimmedDescription = description.trim()

        if (!trimmedTitle || !trimmedCategory || !trimmedPrice || !trimmedDescription) {
            toast.error('All fields are required');
            setSubmitting(false)
            return;
        }
        try {

            await addDoc(collection(fireStore, 'products'), {
                title,
                category,
                price,
                description,
                imageUrl,
                userId: auth.user.uid,
                userName: auth.user.displayName || 'anonymous',
                createAt: new Date().toDateString()

            })
            setImage(null)
            const datas = await fetchFromFireStore()
            setItems(datas)
            toggleModalSell();
            toast.success('Product added successfully!');

        } catch (error) {
            console.log(error);
            toast.error('Failed to add items to the firestore')

        } finally {
            setSubmitting(false)
        }

    }




    return (
        <div>
            <Modal theme={{
                "content": {
                    "base": "relative w-full p-4 md:h-auto",
                    "inner": "relative flex max-h-[90dvh] flex-col rounded-lg bg-white shadow dark: bg-gray-700"
                }
            }} onClick={toggleModalSell} show={status} className='bg-black' position={'center'} size='md' popup={true}>

                <ModalBody className="bg-white h-96 p-0 rounded-md" onClick={(event) => event.stopPropagation()}>

                    <img
                        onClick={() => {
                            toggleModalSell();
                            setImage(null);
                        }}
                        className='w-6 absolute z-10 top-6 right-8 cursor-pointer'
                        src={close} alt="" />
                    <div className='p-6 pl-8 pr-8 pb-8'>
                        <p className='font-bold text-lg mb-3'>Sell Item </p>

                        <form onSubmit={handleSubmit}>

                            {/* Title - text */}
                            <div className="pt-2 w-full relative">
                                <input
                                    id="sell-title"
                                    type="text"
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder=" "
                                    className="w-full border-2 border-black rounded-md p-3 pt-4 pb-2 focus:outline-none peer"
                                />
                                <label htmlFor="sell-title" className="absolute pl-1 pr-1 left-2.5 top-0 bg-white text-sm peer-focus:top-0 peer-focus:text-sm transition-all duration-200 peer-placeholder-shown:text-base peer-placeholder-shown:top-5">
                                    Title *
                                </label>
                            </div>

                            {/* Category - select */}
                            <div className="pt-2 w-full relative">
                                <select
                                    id="sell-category"
                                    onChange={(e) => setCategory(e.target.value)}
                                    defaultValue=""
                                    className="w-full border-2 border-black rounded-md p-3 pt-4 pb-2 focus:outline-none appearance-none bg-white text-gray-700 peer"
                                >
                                    <option value="" disabled>Select Category</option>
                                    <option value="Cars">Cars</option>
                                    <option value="Motorcycles">Motorcycles</option>
                                    <option value="Mobile Phones">Mobile Phones</option>
                                    <option value="For Sale: Houses & Apartments">For Sale: Houses &amp; Apartments</option>
                                    <option value="Scooters">Scooters</option>
                                    <option value="Commercial & Other Vehicles">Commercial &amp; Other Vehicles</option>
                                    <option value="Electronics & Appliances">Electronics &amp; Appliances</option>
                                    <option value="Furniture">Furniture</option>
                                    <option value="Fashion">Fashion</option>
                                    <option value="Books, Sports & Hobbies">Books, Sports &amp; Hobbies</option>
                                    <option value="Pets">Pets</option>
                                    <option value="Services">Services</option>
                                </select>
                                <label htmlFor="sell-category" className="absolute pl-1 pr-1 left-2.5 top-0 bg-white text-sm">
                                    Category *
                                </label>
                                {/* Dropdown arrow */}
                                <div className="pointer-events-none absolute right-3 top-1/2 translate-y-[-30%] text-gray-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {/* Price - number */}
                            <div className="pt-2 w-full relative">
                                <span className="absolute left-3 top-[18px] text-gray-500 font-medium text-sm pointer-events-none z-10">₹</span>
                                <input
                                    id="sell-price"
                                    type="number"
                                    min="0"
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder=" "
                                    className="w-full border-2 border-black rounded-md p-3 pt-4 pb-2 pl-7 focus:outline-none peer"
                                />
                                <label htmlFor="sell-price" className="absolute pl-1 pr-1 left-2.5 top-0 bg-white text-sm peer-focus:top-0 peer-focus:text-sm transition-all duration-200 peer-placeholder-shown:text-base peer-placeholder-shown:top-5">
                                    Price (₹) *
                                </label>
                            </div>

                            {/* Description - textarea */}
                            <div className="pt-2 w-full relative">
                                <textarea
                                    id="sell-description"
                                    rows={3}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder=" "
                                    className="w-full border-2 border-black rounded-md p-3 pt-4 pb-2 focus:outline-none resize-none peer"
                                />
                                <label htmlFor="sell-description" className="absolute pl-1 pr-1 left-2.5 top-0 bg-white text-sm peer-focus:top-0 peer-focus:text-sm transition-all duration-200 peer-placeholder-shown:text-base peer-placeholder-shown:top-5">
                                    Description *
                                </label>
                            </div>

                            <div className='pt-2 w-full relative'>


                                {image ? (
                                    <div className='relative h-40 sm:h-60 w-full flex justify-center border-2 border-black border solid rounded-md overflow-hidden'>
                                        <img className="object-contain" src={URL.createObjectURL(image)} alt="" />
                                    </div>

                                ) : (
                                    <div className='relative h-40 sm:h-60 w-full border-2 border-black border-solid rounded-md'>
                                        <input onChange={(handleImageUpload)}
                                            type="file"
                                            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer z-30"

                                        />

                                        <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] flex flex-col items-center">
                                            <img className="w-12" src={fileUpload} alt="" />
                                            <p className="text-center text-sm pt-2">Click to upload images</p>
                                            <p className="text-center text-sm pt-2">SVG, PNG, JPG</p>
                                        </div>

                                    </div>
                                )}

                            </div>

                            {
                                submitting ? (
                                    <div className='w-full flex h-14 justify-center pt-4 pb-2'>
                                        <img src={loading} alt="loading" />
                                    </div>
                                ) : (
                                    <div className='w-full pt-2'>
                                        <button className='w-full p-3 rounded-lg text-white'
                                            style={{ backgroundColor: '#002f34' }}
                                        >Sell Item</button>

                                    </div>
                                )

                            }
                        </form>
                    </div>
                </ModalBody>
            </Modal>
        </div>
    )

}
export default Sell
