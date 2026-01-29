import { useState } from "react";
import { useOrders } from "../context/OrderContext";
import { useParams } from "react-router-dom";

export default function OrderForm({ price }) {
  const { symbol } = useParams();
  const { placeOrder, balance } = useOrders();

  const [type, setType] = useState("BUY");
  const [orderType, setOrderType] = useState("MARKET");
  const [quantity, setQuantity] = useState(1);
  const [limitPrice, setLimitPrice] = useState(price);

  function submitOrder() {
    if (quantity <= 0) {
      alert("Quantity must be greater than 0");
      return;
    }

    if (orderType === "LIMIT" && limitPrice <= 0) {
      alert("Limit price must be greater than 0");
      return;
    }

    placeOrder({
      symbol,
      type,
      quantity,
      orderType,
      price: orderType === "MARKET" ? price : limitPrice,
    });
  }

  return (
    <div style={{ marginTop: "20px", padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
      <h3>Place Order</h3>

      <p>Available Balance: ₹{balance.toFixed(2)}</p>

      <div className="order-form-controls" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        {/* BUY / SELL */}
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="form-group"
          style={{width: '100px'}}
        >
          <option value="BUY">Buy</option>
          <option value="SELL">Sell</option>
        </select>

        {/* MARKET / LIMIT */}
        <select
          value={orderType}
          onChange={(e) => setOrderType(e.target.value)}
          className="form-group"
          style={{width: '120px'}}
        >
          <option value="MARKET">Market</option>
          <option value="LIMIT">Limit</option>
        </select>

        {/* Quantity */}
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="form-group"
          style={{width: '100px'}}
          placeholder="Qty"
        />

        {/* Limit Price */}
        {orderType === "LIMIT" && (
          <input
            type="number"
            min="1"
            value={limitPrice}
            onChange={(e) => setLimitPrice(Number(e.target.value))}
            className="form-group"
            style={{width: '120px'}}
            placeholder="Limit Price"
          />
        )}

        <button
          onClick={submitOrder}
          className={`btn ${type === "BUY" ? "btn-success" : "btn-danger"}`}
        >
          Place {type} Order
        </button>
      </div>
    </div>
  );
}
