import { useOrders } from "../context/OrderContext";
import { useMarket } from "../context/MarketContext";
import Skeleton from "../layout/Skeleton";

const PortfolioRowSkeleton = () => (
  <tr>
    <td>
      <Skeleton width="80px" />
    </td>
    <td>
      <Skeleton width="50px" />
    </td>
    <td>
      <Skeleton width="70px" />
    </td>
    <td>
      <Skeleton width="70px" />
    </td>
    <td>
      <Skeleton width="100px" />
    </td>
    <td>
      <Skeleton width="100px" />
    </td>
  </tr>
);

export default function Portfolio() {
  const {
    holdings,
    realisedPnL,
    dayRealisedPnL,
    dayStartPrices,
  } = useOrders();
  const { stocks, loading } = useMarket();

  const holdingEntries = Object.entries(holdings);

  // Case 1: No holdings at all, and not loading
  if (holdingEntries.length === 0 && !loading) {
    return <p style={{ padding: "24px" }}>No holdings yet.</p>;
  }

  // Case 2: We are in a loading state
  if (loading && holdingEntries.length === 0) {
    return (
      <div style={{ padding: "24px" }}>
        <h2>Portfolio</h2>
        <table className="styled-table">
          <thead>
            <tr>
              <th>Symbol</th>
              <th>Qty</th>
              <th>Avg Buy</th>
              <th>Market</th>
              <th>Total Unrealised</th>
              <th>Day Unrealised</th>
            </tr>
          </thead>
          <tbody>
            {[...Array(3)].map((_, i) => (
              <PortfolioRowSkeleton key={i} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Case 3: We have holdings and market data is loaded
  let unrealisedPnL = 0;
  let dayUnrealisedPnL = 0;

  const rows = holdingEntries.map(([symbol, holding]) => {
    const stock = stocks.find((s) => s.symbol === symbol);
    if (!stock) {
      // Render skeleton row if a specific stock's data isn't ready
      return <PortfolioRowSkeleton key={symbol} />;
    }

    const pnl = (stock.price - holding.avgPrice) * holding.quantity;
    unrealisedPnL += pnl;

    const dayStart = dayStartPrices[symbol];
    const dayPnl = (stock.price - dayStart) * holding.quantity;
    dayUnrealisedPnL += dayPnl;

    return (
      <tr key={symbol}>
        <td>{symbol}</td>
        <td>{holding.quantity}</td>
        <td>{holding.avgPrice}</td>
        <td>{stock.price}</td>
        <td style={{ color: pnl >= 0 ? "green" : "red" }}>{pnl.toFixed(2)}</td>
        <td style={{ color: dayPnl >= 0 ? "green" : "red" }}>
          {dayPnl.toFixed(2)}
        </td>
      </tr>
    );
  });

  const totalPnL = realisedPnL + unrealisedPnL;
  const dayTotalPnL = dayRealisedPnL + dayUnrealisedPnL;

  return (
    <div style={{ padding: "24px" }}>
      <h2>Portfolio</h2>

      <table className="styled-table">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Qty</th>
            <th>Avg Buy</th>
            <th>Market</th>
            <th>Total Unrealised</th>
            <th>Day Unrealised</th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>

      <div style={{ marginTop: "24px" }}>
        <p>
          <strong>Day P&L:</strong>{" "}
          <span style={{ color: dayTotalPnL >= 0 ? "green" : "red" }}>
            {dayTotalPnL.toFixed(2)}
          </span>
        </p>

        <p>
          <strong>Total P&L:</strong>{" "}
          <span style={{ color: totalPnL >= 0 ? "green" : "red" }}>
            {totalPnL.toFixed(2)}
          </span>
        </p>
      </div>
    </div>
  );
}
