import React from 'react';
import { useNavigate } from "react-router-dom";
import '../App.css';

const Header = () => {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  return (
    <header className="navbar">
      <div className="brand-logo">Stock Simulator</div>
      <button 
        onClick={handleLogout}
        className="logout-button"
      >
        Logout
      </button>
    </header>
  );
};

export default Header;
