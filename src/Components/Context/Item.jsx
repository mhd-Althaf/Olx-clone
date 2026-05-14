import { createContext, useContext, useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { fireStore } from "../Firebase/Firebase";
import { UserAuth } from "./Auth";


const Context=createContext();
 export const ItemsContext=()=>useContext(Context)//customHook
 export const ItemsContextProvider=({children})=>{
    const [items,setItems]=useState(null);
    const [wishlist, setWishlist] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const { user } = UserAuth();



useEffect(()=>{
    const fetchItemsFromFireStore= async()=>{
try{
    const productsCollection=collection(fireStore,'products')
    const productSnapshot=await getDocs(productsCollection)
    const productsList=productSnapshot.docs.map(doc=>({
      id:doc.id,
      ...doc.data()
   }))

   setItems(productsList)
} catch (error){
    console.log(error,'error fetching products')
   
}
    }

    fetchItemsFromFireStore();
},[])

useEffect(() => {

    const fetchWishlist = async () => {

      if (!user) return;

      const snapshot = await getDocs(
        collection(fireStore, "users", user.uid, "wishlist")
      );

      const list = snapshot.docs.map(doc => doc.data());

      setWishlist(list);
    };

    fetchWishlist();

  }, [user]);

return(
    <>

    <Context.Provider value={{items,setItems,wishlist,setWishlist,searchQuery,setSearchQuery}}>
        {children}
    </Context.Provider>
    </>
)

}
    


