import { Link } from "react-router-dom";
import { useWatchlist } from "../context/WatchlistContext";
import { useMarket } from "../context/MarketContext";

export default function Watchlist() {
  const { watchlist, removeFromWatchlist } = useWatchlist();
  const { stocks } = useMarket();

  if (watchlist.length === 0) {
    return (
      <div style={{ padding: "24px" }}>
        <h2>Watchlist</h2>
        <p>No stocks in your watchlist.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px" }}>
      <h2>Watchlist</h2>

      <table className="styled-table">
        <thead>
          <tr>
            <th align="left">Symbol</th>
            <th align="left">Name</th>
            <th align="right">Price</th>
            <th align="right">Change</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {watchlist.map((symbol) => {
            const stock = stocks.find((s) => s.symbol === symbol);

            if (!stock) return null;

            return (
              <tr key={symbol}>
                <td>
                  <Link to={`/stock/${symbol}`}>{symbol}</Link>
                </td>
                <td>{stock.name}</td>
                <td align="right">${stock.price}</td>
                <td
                  align="right"
                  style={{
                    color: stock.change >= 0 ? "green" : "red",
                  }}
                >
                  {stock.change >= 0 ? "▲" : "▼"} {stock.change}
                </td>
                <td align="right">
                  <button
                    onClick={() => removeFromWatchlist(symbol)}
                    className="btn btn-danger btn-small"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
