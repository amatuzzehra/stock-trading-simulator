import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useMarket } from "./MarketContext";
import { useAlerts } from "./AlertContext";

const OrderContext = createContext();

export function OrderProvider({ children }) {
  const { stocks } = useMarket();
  const { pushAlert } = useAlerts();

  const [balance, setBalance] = useState(100000);
  const [orders, setOrders] = useState([]);
  const [holdings, setHoldings] = useState({});
  const [realisedPnL, setRealisedPnL] = useState(0);
  const [dayRealisedPnL, setDayRealisedPnL] = useState(0);

  const dayStartPrices = useRef({});

  /* =========================
     CAPTURE DAY START PRICES
  ========================= */
  useEffect(() => {
    stocks.forEach((stock) => {
      if (!dayStartPrices.current[stock.symbol]) {
        dayStartPrices.current[stock.symbol] = stock.price;
      }
    });
  }, [stocks]);

  /* =========================
     PLACE ORDER
  ========================= */
  function placeOrder(order) {
    const { symbol, type, quantity, orderType, price } = order;
    const marketPrice =
      stocks.find((s) => s.symbol === symbol)?.price ?? price;

    if (type === "BUY") {
      const cost =
        orderType === "MARKET"
          ? marketPrice * quantity
          : price * quantity;

      if (cost > balance) {
        pushAlert("❌ Insufficient funds to place order");
        return;
      }

      setBalance((b) => b - cost);
    }

    if (type === "SELL") {
      const holding = holdings[symbol];
      if (!holding || holding.quantity < quantity) {
        pushAlert("❌ Insufficient holdings to sell");
        return;
      }
    }

    const newOrder = {
      id: Date.now(),
      symbol,
      type,
      quantity,
      price,
      orderType,
      status: orderType === "MARKET" ? "EXECUTED" : "OPEN",
      filledQuantity: orderType === "MARKET" ? quantity : 0,
      remainingQuantity:
        orderType === "MARKET" ? 0 : quantity,
      executedPrice: orderType === "MARKET" ? marketPrice : null,
      _alerted: false,
    };

    setOrders((prev) => [...prev, newOrder]);

    if (orderType === "MARKET") {
      executeFill(newOrder, quantity, marketPrice);
    }
  }

  /* =========================
     EXECUTE PARTIAL / FULL FILL
  ========================= */
  function executeFill(order, fillQty, executionPrice) {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== order.id) return o;

        const newFilled = o.filledQuantity + fillQty;
        const remaining = o.quantity - newFilled;

        return {
          ...o,
          filledQuantity: newFilled,
          remainingQuantity: remaining,
          executedPrice: executionPrice,
          status:
            remaining === 0
              ? "EXECUTED"
              : "PARTIALLY_EXECUTED",
        };
      })
    );

    if (order.type === "BUY") {
      updateHoldingsBuy(order.symbol, executionPrice, fillQty);
    }

    if (order.type === "SELL") {
      updateHoldingsSell(order.symbol, executionPrice, fillQty);
    }
  }

  /* =========================
     EXECUTION ALERTS (SAFE)
  ========================= */
  useEffect(() => {
    orders.forEach((order) => {
      if (order.status === "EXECUTED" && !order._alerted) {
        setTimeout(() => {
          pushAlert(
            `${order.type} ${order.filledQuantity} ${order.symbol} @ ₹${order.executedPrice} executed`
          );
        }, 0);

        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, _alerted: true } : o
          )
        );
      }
    });
  }, [orders, pushAlert]);

  /* =========================
     CANCEL ORDER
  ========================= */
  function cancelOrder(orderId) {
    setOrders((prev) =>
      prev.map((o) => {
        if (
          o.id !== orderId ||
          !["OPEN", "PARTIALLY_EXECUTED"].includes(o.status)
        )
          return o;

        if (o.type === "BUY") {
          setBalance((b) => b + o.price * o.remainingQuantity);
        }

        return { ...o, status: "CANCELLED" };
      })
    );
  }

  /* =========================
     HOLDINGS & P&L
  ========================= */
  function updateHoldingsBuy(symbol, price, quantity) {
    setHoldings((prev) => {
      const existing = prev[symbol];

      if (!existing) {
        return { ...prev, [symbol]: { quantity, avgPrice: price } };
      }

      const totalQty = existing.quantity + quantity;
      const totalCost =
        existing.avgPrice * existing.quantity + price * quantity;

      return {
        ...prev,
        [symbol]: {
          quantity: totalQty,
          avgPrice: +(totalCost / totalQty).toFixed(2),
        },
      };
    });
  }

  function updateHoldingsSell(symbol, price, quantity) {
    setHoldings((prev) => {
      const existing = prev[symbol];
      const remainingQty = existing.quantity - quantity;

      const pnl = (price - existing.avgPrice) * quantity;
      setRealisedPnL((p) => p + pnl);

      const dayStart = dayStartPrices.current[symbol];
      const dayPnl = (price - dayStart) * quantity;
      setDayRealisedPnL((p) => p + dayPnl);

      setBalance((b) => b + price * quantity);

      if (remainingQty === 0) {
        const { [symbol]: _, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [symbol]: { ...existing, quantity: remainingQty },
      };
    });
  }

  /* =========================
     MATCHING ENGINE (PARTIAL)
  ========================= */
  useEffect(() => {
    orders.forEach((order) => {
      if (
        !["OPEN", "PARTIALLY_EXECUTED"].includes(order.status)
      )
        return;

      const stock = stocks.find((s) => s.symbol === order.symbol);
      if (!stock) return;

      const marketPrice = stock.price;

      const priceMatch =
        (order.type === "BUY" && marketPrice <= order.price) ||
        (order.type === "SELL" && marketPrice >= order.price);

      if (!priceMatch) return;

      const remaining = order.quantity - order.filledQuantity;
      if (remaining <= 0) return;

      const fillQty = Math.max(
        1,
        Math.floor(
          remaining * (0.3 + Math.random() * 0.3)
        )
      );

      executeFill(order, Math.min(fillQty, remaining), marketPrice);
    });
  }, [stocks]);

  return (
    <OrderContext.Provider
      value={{
        balance,
        orders,
        holdings,
        realisedPnL,
        dayRealisedPnL,
        dayStartPrices: dayStartPrices.current,
        placeOrder,
        cancelOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  return useContext(OrderContext);
}
