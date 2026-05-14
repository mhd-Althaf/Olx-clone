

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css"; // make sure path correct
import { AuthProvider } from "./Components/Context/Auth";
import { ItemsContextProvider } from "./Components/Context/Item";
import { BrowserRouter } from 'react-router-dom'

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
  <BrowserRouter>
  <AuthProvider>
  <ItemsContextProvider>
    <App />
  </ItemsContextProvider>
  </AuthProvider>
</BrowserRouter>
</React.StrictMode>

);
