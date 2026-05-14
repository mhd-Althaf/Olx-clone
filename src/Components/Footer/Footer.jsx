import React from 'react';

const Footer = () => {
  return (
    <div className="flex flex-col w-full">
      
      
      
      <div className="w-full bg-slate-100 border-t border-gray-300 py-4 px-4 sm:px-10 lg:px-44 text-xs text-gray-700">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
         
          <div>
            <h3 className="font-bold text-gray-800 mb-2 text-sm">POPULAR LOCATIONS</h3>
            <ul className="space-y-1">
              <li><a href="#" className="hover:underline">Kolkata</a></li>
              <li><a href="#" className="hover:underline">Mumbai</a></li>
              <li><a href="#" className="hover:underline">Chennai</a></li>
              <li><a href="#" className="hover:underline">Pune</a></li>
            </ul>
          </div>

         
          <div>
            <h3 className="font-bold text-gray-800 mb-2 text-sm">TRENDING LOCATIONS</h3>
            <ul className="space-y-1">
              <li><a href="#" className="hover:underline">Bhubaneshwar</a></li>
              <li><a href="#" className="hover:underline">Hyderabad</a></li>
              <li><a href="#" className="hover:underline">Chandigarh</a></li>
              <li><a href="#" className="hover:underline">Nashik</a></li>
            </ul>
          </div>

        
          <div>
            <h3 className="font-bold text-gray-800 mb-2 text-sm">ABOUT US</h3>
            <ul className="space-y-1">
              <li><a href="#" className="hover:underline">About OLX Group</a></li>
              <li><a href="#" className="hover:underline">Careers</a></li>
              <li><a href="#" className="hover:underline">Contact Us</a></li>
              <li><a href="#" className="hover:underline">OLXPeople</a></li>
              <li><a href="#" className="hover:underline">Waah Jobs</a></li>
            </ul>
          </div>

        
          <div>
            <h3 className="font-bold text-gray-800 mb-2 text-sm">OLX</h3>
            <ul className="space-y-1">
              <li><a href="#" className="hover:underline">Help</a></li>
              <li><a href="#" className="hover:underline">Sitemap</a></li>
              <li><a href="#" className="hover:underline">Legal & Privacy information</a></li>
              <li><a href="#" className="hover:underline">Blog</a></li>
              <li><a href="#" className="hover:underline">OLX Autos Sell Car</a></li>
            </ul>
          </div>
        </div>

        
        <div className="flex flex-col sm:flex-row justify-between items-center mt-10 border-t border-gray-300 pt-5">
           <div className="flex gap-4 mb-4 sm:mb-0">
             <span className="font-bold text-gray-800 text-sm">FOLLOW US</span>
            
             <div className="flex gap-2">
                <span className="w-5 h-5 bg-gray-400 rounded-full cursor-pointer"></span>
                <span className="w-5 h-5 bg-gray-400 rounded-full cursor-pointer"></span>
                <span className="w-5 h-5 bg-gray-400 rounded-full cursor-pointer"></span>
                <span className="w-5 h-5 bg-gray-400 rounded-full cursor-pointer"></span>
             </div>
           </div>
           <div className="flex gap-4">
               
               <div className="w-24 h-8 bg-gray-800 rounded text-white flex items-center justify-center text-[10px]">App Store</div>
               <div className="w-24 h-8 bg-gray-800 rounded text-white flex items-center justify-center text-[10px]">Google Play</div>
           </div>
        </div>
      </div>

   
      <div style={{ backgroundColor: '#002f34' }} className="w-full text-white py-4 px-4 sm:px-10 lg:px-44 flex flex-col sm:flex-row justify-between items-center text-xs">
         <p>Help - Sitemap</p>
         <p>All rights reserved © 2006-2025 OLX</p>
      </div>
    </div>
  );
};

export default Footer;
