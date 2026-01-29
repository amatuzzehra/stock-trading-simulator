import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./auth/Login";
import ProtectedRoute from "./auth/ProtectedRoute";
import MarketWatch from "./market/MarketWatch";
import StockDetail from "./market/StockDetail";
import Portfolio from "./portfolio/Portfolio";
import OrderHistory from "./orders/OrderHistory";
import Watchlist from "./watchlist/Watchlist";
import ErrorBoundary from "./layout/ErrorBoundary";
import Header from "./layout/Header";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <div className="app-container">
          <Header />
          <div className="main-content">
            <Routes>
              {/* Default route */}
              <Route path="/" element={<Navigate to="/login" />} />

              {/* Public */}
              <Route path="/login" element={<Login />} />

              {/* Protected */}
              <Route
                path="/market"
                element={
                  <ProtectedRoute>
                    <MarketWatch />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/stock/:symbol"
                element={
                  <ProtectedRoute>
                    <StockDetail />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/portfolio"
                element={
                  <ProtectedRoute>
                    <Portfolio />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/watchlist"
                element={
                  <ProtectedRoute>
                    <Watchlist />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <OrderHistory />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </div>
        </div>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
