import { useOrders } from "../context/OrderContext";

export default function OrderHistory() {
  const { orders, cancelOrder } = useOrders();

  if (orders.length === 0) {
    return <p style={{ padding: "24px" }}>No orders placed yet.</p>;
  }

  return (
    <div style={{ padding: "24px" }}>
      <h2>Order History</h2>

      <table className="styled-table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Type</th>
            <th>Order</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.symbol}</td>
              <td>{o.type}</td>
              <td>{o.orderType}</td>
              <td>{o.quantity}</td>
              <td>{o.price}</td>
              <td>{o.status}</td>
              <td>
                {["OPEN", "PARTIALLY_EXECUTED"].includes(o.status) && (
                  <button
                    onClick={() => cancelOrder(o.id)}
                    className="btn btn-danger btn-small"
                  >
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
