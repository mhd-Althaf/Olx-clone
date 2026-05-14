

import { initializeApp } from "firebase/app";

import { signInWithPopup } from "firebase/auth";
import { getAuth } from "firebase/auth";

import { GoogleAuthProvider } from "firebase/auth";

import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
import { collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};



const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const storage = getStorage(app)
const fireStore = getFirestore(app)

const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    console.log(result.user);
  } catch (error) {
    console.log(error);
  }
};

const fetchFromFireStore = async () => {
    try {
        const productsCollection = collection(fireStore, 'products')
        const productSnapshot = await getDocs(productsCollection)
        const productList = productSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()

        }))
        console.log('Fetched products from FireStore', productList)
        return productList
    } catch (error) {
        console.log('Error fetching products from Firestore:', error)
        return []
    }
}



export {
    auth,
    provider,
    storage,
    fireStore,
    fetchFromFireStore,
    signInWithGoogle
}