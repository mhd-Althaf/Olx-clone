import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import Favorite from "../../assets/favorite.svg";
import { ItemsContext } from "../Context/Item";
import { doc, setDoc, deleteDoc } from "firebase/firestore";
import { fireStore } from "../Firebase/Firebase";
import { UserAuth } from "../Context/Auth";


const Card = ({ items }) => {

  const { user } = UserAuth();
  const { wishlist, setWishlist, searchQuery } = ItemsContext();
  const [message, setMessage] = useState("");

  const toggleWishlist = async (item) => {

    if (!user) {
      setMessage("Please login first to add to wishlist");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    const isInWishlist = wishlist.some(wishItem => wishItem.id === item.id);

    try {
      if (isInWishlist) {
        // Remove from wishlist
        await deleteDoc(
          doc(fireStore, "users", user.uid, "wishlist", item.id)
        );

        setWishlist((prev) =>
          prev.filter(wishItem => wishItem.id !== item.id)
        );

        setMessage("Removed from wishlist");
      } else {
        // Add to wishlist
        await setDoc(
          doc(fireStore, "users", user.uid, "wishlist", item.id),
          item
        );

        setWishlist((prev) => [...prev, item]);

        setMessage("Added to wishlist");
      }

      setTimeout(() => setMessage(""), 3000);

    } catch (error) {
      console.log(error);
      setMessage("Error updating wishlist");
      setTimeout(() => setMessage(""), 3000);
    }
  };
  
  
  return (
    <div className="p-10 px-5 sm:px-15 md:px-30 lg:px-40 min-h-screen relative">
      {message && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded shadow-lg z-50">
          {message}
        </div>
      )}

      <h1 className="text-2xl">
        {searchQuery
          ? <><span className="text-gray-400 font-normal">Results for </span>"{searchQuery}"</>
          : 'Fresh recommendations'}
      </h1>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 pt-5">

        {items.map((item) => (
          <div key={item.id} className="relative">

            {/* CARD CLICK → DETAILS */}
            <Link to="/details" state={{ item }}>
              <div className="relative w-full h-72 rounded-md bg-gray-50 overflow-hidden">

                <div className="w-full flex justify-center p-2">
                  <img
                    className="h-36 object-contain"
                    src={item.imageUrl || "https://via.placeholder.com/150"}
                    alt={item.title}
                  />
                </div>

                <div className="p-3">
                  <h1 className="font-bold text-xl">₹ {item.price}</h1>
                  <p>{item.category}</p>
                  <p>{item.title}</p>
                </div>

              </div>
            </Link>

           
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(item);
              }}
              className="absolute top-3 right-3 cursor-pointer bg-white p-2 rounded-full shadow-md hover:scale-110 active:scale-95 transition-transform duration-150"
              aria-label={wishlist.some(w => w.id === item.id) ? 'Remove from wishlist' : 'Add to wishlist'}
              style={{ border: 'none', outline: 'none' }}
            >
              {wishlist.some(w => w.id === item.id) ? (
                // Filled red heart — wishlisted
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="#e53935"
                  style={{ display: 'block', transition: 'fill 0.2s ease' }}
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              ) : (
                // Outlined heart — not wishlisted
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="#9ca3af"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ display: 'block', transition: 'stroke 0.2s ease' }}
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              )}
            </button>

          </div>
        ))}

      </div>
    </div>
  );
};

export default Card;
