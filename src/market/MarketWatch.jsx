import React, { useCallback } from "react";
import { useMarket } from "../context/MarketContext";
import { useWatchlist } from "../context/WatchlistContext";
import { Link, useNavigate } from "react-router-dom";
import Skeleton from "../layout/Skeleton";

// Memoized StockRow component for performance
const StockRow = React.memo(({ stock, isWatched, onToggleWatch }) => {
  return (
    <tr>
      <td>
        <button
          onClick={() => onToggleWatch(stock.symbol)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "18px",
          }}
        >
          {isWatched ? "⭐" : "☆"}
        </button>
      </td>
      <td>
        <Link to={`/stock/${stock.symbol}`}>{stock.symbol}</Link>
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
    </tr>
  );
});
StockRow.displayName = 'StockRow'; // For better debugging

const MarketRowSkeleton = () => (
  <tr>
    <td>
      <Skeleton width="24px" height="24px" />
    </td>
    <td>
      <Skeleton width="80px" />
    </td>
    <td>
      <Skeleton width="120px" />
    </td>
    <td align="right">
      <Skeleton width="60px" />
    </td>
    <td align="right">
      <Skeleton width="70px" />
    </td>
  </tr>
);

export default function MarketWatch() {
  const { stocks, loading } = useMarket();
  const { watchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const navigate = useNavigate();

  const toggleWatch = useCallback(
    (symbol) => {
      if (watchlist.includes(symbol)) {
        removeFromWatchlist(symbol);
      } else {
        addToWatchlist(symbol);
      }
    },
    [watchlist, addToWatchlist, removeFromWatchlist]
  );

  return (
    <div style={{ padding: "24px" }}>
      <h2>Market Dashboard</h2>

      {/* Dashboard Cards */}
      <div
        className="market-dashboard-cards"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <DashboardCard
          title="Orders"
          description="View your order history"
          onClick={() => navigate("/orders")}
        />

        <DashboardCard
          title="My Watchlist"
          description="Stocks you are tracking"
          onClick={() => navigate("/watchlist")}
        />

        <DashboardCard
          title="My Portfolio"
          description="Holdings & P&L"
          onClick={() => navigate("/portfolio")}
        />
      </div>

      {/* Market Watch Table */}
      <h3>Market Watch</h3>

      <table className="styled-table">
        <thead>
          <tr>
            <th></th>
            <th align="left">Symbol</th>
            <th align="left">Name</th>
            <th align="right">Price</th>
            <th align="right">Change</th>
          </tr>
        </thead>
        <tbody>
          {loading
            ? [...Array(5)].map((_, i) => <MarketRowSkeleton key={i} />)
            : stocks.map((stock) => (
                <StockRow
                  key={stock.symbol}
                  stock={stock}
                  isWatched={watchlist.includes(stock.symbol)}
                  onToggleWatch={toggleWatch}
                />
              ))}
        </tbody>
      </table>

      {/* Inline Watchlist Preview */}
      {!loading && watchlist.length > 0 && (
        <div style={{ marginTop: "32px" }}>
          <h3>My Watchlist</h3>
          <ul>
            {watchlist.map((symbol) => (
              <li key={symbol}>
                <Link to={`/stock/${symbol}`}>{symbol}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* Dashboard Card Component */
function DashboardCard({ title, description, onClick }) {
  return (
    <div
      onClick={onClick}
      className="card"
    >
      <h4 className="card-title">{title}</h4>
      <p className="card-description">{description}</p>
    </div>
  );
}
