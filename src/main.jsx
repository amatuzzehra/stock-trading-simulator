import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import "./App.css";

import { AlertProvider } from "./context/AlertContext";
import { MarketProvider } from "./context/MarketContext";
import { WatchlistProvider } from "./context/WatchlistContext";
import { OrderProvider } from "./context/OrderContext";
import Alerts from "./alerts/Alerts";

ReactDOM.createRoot(document.getElementById("root")).render(
  
    <AlertProvider>
      <MarketProvider>
        <WatchlistProvider>
          <OrderProvider>
            <App />
            <Alerts />
          </OrderProvider>
        </WatchlistProvider>
      </MarketProvider>
    </AlertProvider>
  
);
