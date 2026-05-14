import React, { useState } from 'react';
import { ItemsContext } from '../Context/Item';
import { deleteDoc, doc } from "firebase/firestore";
import { fireStore } from "../Firebase/Firebase";
import { UserAuth } from "../Context/Auth";
import { useNavigate } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import Login from '../Modal/Login';
import Sell from '../Modal/Sell';



const Wishlist = () => {

    const { user } = UserAuth();
    const { wishlist, setWishlist, items, setItems } = ItemsContext();
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const [openModal, setModal] = useState(false);
    const [openModalSell, setModalSell] = useState(false);
    const toggleModal = () => setModal(!openModal);
    const toggleModalSell = () => setModalSell(!openModalSell);

    const removeFromWishlist = async (id) => {
        try {
            await deleteDoc(
                doc(fireStore, "users", user.uid, "wishlist", id)
            );
            setWishlist((prev) =>
                prev.filter(item => item.id !== id)
            );
            setMessage("Item removed from wishlist");
            setTimeout(() => setMessage(""), 3000);
        } catch (error) {
            console.log(error);
            setMessage("Error removing item");
            setTimeout(() => setMessage(""), 3000);
        }
    };



    return (
        <div className="flex flex-col min-h-screen">

            <Navbar toggleModal={toggleModal} toggleModalSell={toggleModalSell} />
            <Login toggleModal={toggleModal} status={openModal} />
            <Sell setItems={setItems} toggleModalSell={toggleModalSell} status={openModalSell} />

            {/* Main content — pushed below fixed navbar */}
            <div className="flex-1 p-10 pt-32 relative">

                {message && (
                    <div className="fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded shadow-lg z-50">
                        {message}
                    </div>
                )}

                <h1 className="text-2xl font-bold mb-4">My Wishlist</h1>

                {wishlist.length === 0 ? (
                    /* ── Empty State ── */
                    <div className="flex flex-col items-center justify-center mt-20 gap-4">

                        {/* Sleeping heart illustration */}
                        <div className="relative w-36 h-36 select-none">
                            {/* Back heart (lighter) */}
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 100 100"
                                className="absolute top-0 left-6 w-24 h-24 opacity-40"
                                style={{ fill: '#f87171' }}
                            >
                                <path d="M50 85 L15 50 C5 38 10 20 25 18 C35 17 45 25 50 33 C55 25 65 17 75 18 C90 20 95 38 85 50 Z" />
                            </svg>

                            {/* Front heart (main) */}
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 100 100"
                                className="absolute bottom-0 left-0 w-28 h-28"
                                style={{ fill: '#f87171' }}
                            >
                                <path d="M50 85 L15 50 C5 38 10 20 25 18 C35 17 45 25 50 33 C55 25 65 17 75 18 C90 20 95 38 85 50 Z" />
                                {/* Eyes */}
                                <ellipse cx="38" cy="52" rx="4" ry="2.5" fill="#fff" opacity="0.85" />
                                <ellipse cx="55" cy="50" rx="4" ry="2.5" fill="#fff" opacity="0.85" />
                            </svg>

                            {/* Z Z Z */}
                            <div
                                className="absolute"
                                style={{ top: '6px', right: '0px', fontSize: '13px', color: '#6b7280', fontWeight: 700, letterSpacing: '2px', lineHeight: '1.6' }}
                            >
                                Z<br />Z<br />Z
                            </div>
                        </div>

                        <p className="text-lg font-semibold text-gray-800 mt-2">
                            You haven't liked any ads yet
                        </p>
                        <p className="text-sm text-gray-500 text-center max-w-xs">
                            Like ads and share them with the world
                        </p>

                        <button
                            onClick={() => navigate('/')}
                            className="mt-3 px-8 py-2 border border-gray-400 rounded text-gray-700 font-semibold hover:bg-gray-100 transition-colors"
                        >
                            Discover
                        </button>
                    </div>
                ) : (
                    wishlist.map(item => (
                        <div
                            key={item.id}
                            className="border p-3 mt-3 flex gap-4 items-center rounded"
                        >
                            <img
                                src={item.imageUrl || "https://via.placeholder.com/150"}
                                alt={item.title}
                                className="w-24 h-24 object-cover rounded"
                            />
                            <div className="flex-1">
                                <h2 className="font-semibold">{item.title}</h2>
                                <p>₹ {item.price}</p>
                                <button
                                    className="mt-2 px-3 py-1 bg-red-500 text-white rounded"
                                    onClick={() => removeFromWishlist(item.id)}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <Footer />

        </div>
    );
};

export default Wishlist;
