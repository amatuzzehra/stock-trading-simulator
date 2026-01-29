import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { generateNextPrice } from "../utils/priceEngine";
import { useAlerts } from "./AlertContext";

const MarketContext = createContext();

const initialStocks = [
  { symbol: "AAPL", name: "Apple", price: 180, change: 0, volume: 10000 },
  { symbol: "GOOG", name: "Google", price: 140, change: 0, volume: 8000 },
  { symbol: "TSLA", name: "Tesla", price: 250, change: 0, volume: 12000 },
];

export function MarketProvider({ children }) {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { pushAlert } = useAlerts();
  const priceAlerts = useRef({});

  /* =========================
     INITIAL DATA LOAD
  ========================= */
  useEffect(() => {
    const timer = setTimeout(() => {
      setStocks(initialStocks);
      setLoading(false);
    }, 1500); // Simulate 1.5s network delay
    return () => clearTimeout(timer);
  }, []);

  /* =========================
     ADD PRICE ALERT
  ========================= */
  function addPriceAlert(symbol, targetPrice) {
    priceAlerts.current[symbol] = targetPrice;
  }

  /* =========================
     PRICE UPDATE LOOP
  ========================= */
  useEffect(() => {
    if (loading) return; // Don't start interval until loaded

    const interval = setInterval(() => {
      setStocks((prev) =>
        prev.map((stock) => {
          const { price, change } = generateNextPrice(stock.price);

          // 🔔 PRICE THRESHOLD ALERT
          const alertPrice = priceAlerts.current[stock.symbol];
          if (alertPrice && price >= alertPrice) {
            pushAlert(`🔔 ${stock.symbol} crossed ₹${alertPrice}`);
            delete priceAlerts.current[stock.symbol]; // fire once
          }

          return { ...stock, price, change };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [loading, pushAlert]);

  return (
    <MarketContext.Provider
      value={{
        stocks,
        loading,
        addPriceAlert,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}

export function useMarket() {
  return useContext(MarketContext);
}
