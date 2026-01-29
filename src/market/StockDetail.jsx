import { useParams, Link, useNavigate } from "react-router-dom";
import { useMarket } from "../context/MarketContext";
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { generateHistoricalPrices } from "../utils/priceEngine";
import OrderForm from "../orders/OrderForm";
import { useAlerts } from "../context/AlertContext";
import Skeleton from "../layout/Skeleton";

const StockDetailSkeleton = () => (
  <div style={{ padding: "24px" }}>
    <Skeleton width="150px" height="24px" />
    <br />
    <h2>
      <Skeleton width="300px" height="36px" />
    </h2>
    <p>
      <Skeleton width="250px" height="28px" />
    </p>

    {/* Skeletons for forms/buttons */}
    <div style={{ marginTop: "16px" }}>
      <Skeleton height="40px" />
    </div>
    <div style={{ marginTop: "12px" }}>
      <Skeleton height="30px" />
    </div>

    {/* Skeleton for chart */}
    <div style={{ marginTop: "16px" }}>
      <Skeleton height="300px" />
    </div>

    {/* Skeleton for overview */}
    <div style={{ marginTop: "24px" }}>
      <h3>
        <Skeleton width="200px" />
      </h3>
      <p>
        <Skeleton />
      </p>
      <p>
        <Skeleton width="80%" />
      </p>
    </div>
  </div>
);

export default function StockDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const { stocks, loading, addPriceAlert } = useMarket();
  const { pushAlert } = useAlerts();

  const stock = stocks.find((s) => s.symbol === symbol);

  const [timeframe, setTimeframe] = useState("1D");
  const [chartData, setChartData] = useState([]);
  const [alertPrice, setAlertPrice] = useState("");

  useEffect(() => {
    if (!stock) return;

    const points =
      timeframe === "1D" ? 20 : timeframe === "1W" ? 40 : 60;

    setChartData(generateHistoricalPrices(stock.price, points));
  }, [timeframe, stock]);

  const handleSetAlert = () => {
    const targetPrice = parseFloat(alertPrice);
    if (!targetPrice || targetPrice <= 0) {
      pushAlert("❌ Please enter a valid price for the alert.");
      return;
    }
    addPriceAlert(symbol, targetPrice);
    pushAlert(`🔔 Alert set for ${symbol} at ${targetPrice}`);
    setAlertPrice(""); // Clear input
  };

  if (loading || !stock) {
    return <StockDetailSkeleton />;
  }

  return (
    <div style={{ padding: "24px" }}>
      <Link to="/market">← Back to Market</Link>

      <h2>
        {stock.name} ({stock.symbol})
      </h2>

      <p>
        Current Price: <strong>${stock.price}</strong>
      </p>

      {/* Price Alert UI */}
      <div style={{ marginTop: "16px", display: "flex", alignItems: "center" }}>
        <input
          type="number"
          value={alertPrice}
          onChange={(e) => setAlertPrice(e.target.value)}
          placeholder={`e.g., > ${stock.price}`}
          className="form-group"
          style={{width: '150px', marginBottom: 0}}
        />
        <button
          onClick={handleSetAlert}
          className="btn btn-warning"
          style={{ marginLeft: "8px" }}
        >
          Set Alert
        </button>
      </div>

      {/* Order Placement */}
      <OrderForm price={stock.price} />

      {/* Action Buttons */}
      <div style={{ marginTop: "24px", display: 'flex', gap: '10px' }}>
        <button
          onClick={() => navigate("/orders")}
          className="btn btn-primary"
        >
          View Orders
        </button>

        <button
          onClick={() => navigate("/portfolio")}
          className="btn btn-success"
        >
          View Portfolio
        </button>
      </div>

      {/* Timeframe Buttons */}
      <div style={{ marginTop: "24px", marginBottom: "12px" }}>
        {["1D", "1W", "1M"].map((tf) => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className="btn btn-small"
            style={{
              marginRight: "8px",
              backgroundColor: timeframe === tf ? "#2563eb" : "#e5e7eb",
              color: timeframe === tf ? "#fff" : "#000",
            }}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <XAxis dataKey="time" />
          <YAxis domain={["auto", "auto"]} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#2563eb"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Company Overview */}
      <div style={{ marginTop: "24px" }}>
        <h3>Company Overview</h3>
        <p>
          {stock.name} is a leading company in its sector. This is mock data
          used for demonstration purposes in the trading simulator.
        </p>
      </div>
    </div>
  );
}
