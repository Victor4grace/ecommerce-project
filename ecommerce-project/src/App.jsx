
import axios from 'axios';
import { Routes, Route, Navigate } from 'react-router';
import { useState, useEffect } from 'react';

import { HomePage } from './pages/home/HomePage';
import { CheckoutPage } from './pages/checkout/CheckoutPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { TrackingPage } from './pages/TrackingPage';
import { Header404 } from './pages/header404';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { useAuth } from './context/AuthContext';

import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

window.axios = axios;

function App() {
  const { user, loading } = useAuth();
  const [cart, setCart] = useState([]);

  const loadCart = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      setCart([]);
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/cart-items?expand=product`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(response.data);
    } catch (error) {
      console.error('Could not load cart:', error);
      setCart([]);
    }
  };

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      setCart([]);
    }
  }, [user]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <LoginPage />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <RegisterPage />}
      />

      <Route
        path="/"
        element={
          user
            ? <HomePage cart={cart} loadCart={loadCart} />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/checkout"
        element={
          user
            ? <CheckoutPage cart={cart} loadCart={loadCart} />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/orders"
        element={
          user
            ? <OrdersPage cart={cart} loadCart={loadCart} />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        path="/tracking/:orderId/:productId"
        element={
          user
            ? <TrackingPage cart={cart} />
            : <Navigate to="/login" replace />
        }
      />

      <Route
        path="*"
        element={
          user
            ? <Header404 cart={cart} />
            : <Navigate to="/login" replace />
        }
      />
    </Routes>
  );
}

export default App;
