
import axios from 'axios';
import { useState, useEffect } from 'react';
import { Header } from '../../component/Header';
import './OrdersPage.css';
import { OrdersGrid } from './OrdersGrid';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function OrdersPage({ cart, loadCart }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrdersData = async () => {
      const token = localStorage.getItem('token');

      if (!token) return;

      try {
        const response = await axios.get(
          `${API_URL}/orders?expand=products`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setOrders(response.data);
      } catch (error) {
        console.error('Could not load orders:', error);
      }
    };

    fetchOrdersData();
  }, []);

  return (
    <>
      <link rel="icon" type="image/svg+xml" href="/orders-favicon.png" />
      <title>Orders</title>

      <Header cart={cart} />

      <div className="orders-page">
        <div className="page-title">Your Orders</div>

        <OrdersGrid
          orders={orders}
          cart={cart}
          loadCart={loadCart}
        />
      </div>
    </>
  );
}
