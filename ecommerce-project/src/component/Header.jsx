
import { NavLink, useNavigate, useSearchParams } from 'react-router';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import cartLogo from '../assets/images/icons/cart-icon.png';
import searchLogo from '../assets/images/icons/search-icon.png';
import './header.css';

export function Header({ cart }) {
  const [searchText, setSearchText] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuth();

  let totalQuantity = 0;

  cart.forEach((cartItem) => {
    totalQuantity += cartItem.quantity;
  });

  const handleSearch = () => {
    navigate(`/?search=${encodeURIComponent(searchText)}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="header">
      <div className="left-section">
        <NavLink to="/" className="header-link">
          {/* <span className="v-logo">V</span> */}
          <span className="i-logo">VICTOR</span>
        </NavLink>
      </div>

      <div className="middle-section">
        <input
          className="search-bar"
          type="text"
          placeholder="Search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              handleSearch();
            }
          }}
        />

        <button className="search-button" onClick={handleSearch}>
          <img className="search-icon" src={searchLogo} alt="Search" />
        </button>
      </div>

      <div className="right-section">
        <span className="welcome-text">
          Hi, {user?.name}
        </span>

        <NavLink className="orders-link header-link" to="/orders">
          <span className="orders-text">Orders</span>
        </NavLink>

        <NavLink className="cart-link header-link" to="/checkout">
          <img className="cart-icon" src={cartLogo} alt="Cart" />
          <span className="cart-quantity">{totalQuantity}</span>
          <span className="cart-text">Cart</span>
        </NavLink>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}
