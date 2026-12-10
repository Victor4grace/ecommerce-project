
import { Link, useParams } from 'react-router';
import { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { Header } from '../component/Header';
import '../component/header.css';
import './TrackingPage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function TrackingPage({ cart }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const { orderId, productId } = useParams();

  useEffect(() => {
    const fetchTrackData = async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await axios.get(
          `${API_URL}/orders/${orderId}?expand=products`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setOrder(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Could not load tracking information.'
        );
      }
    };

    fetchTrackData();
  }, [orderId]);

  if (error) {
    return <div className="tracking-page">{error}</div>;
  }

  if (!order) {
    return <div className="tracking-page">Loading tracking information...</div>;
  }

  const orderProduct = order.products.find((item) => {
    return item.product.id === productId;
  });

  if (!orderProduct) {
    return <div className="tracking-page">Product not found in this order.</div>;
  }

  const totalDeliveryTimeMs =
    orderProduct.estimatedDeliveryTimeMs - order.orderTimeMs;

  const timePassedMs = dayjs().valueOf() - order.orderTimeMs;

  let deliveryPercent =
    totalDeliveryTimeMs > 0
      ? (timePassedMs / totalDeliveryTimeMs) * 100
      : 100;

  deliveryPercent = Math.max(0, Math.min(deliveryPercent, 100));

  const isPreparing = deliveryPercent < 33;
  const isShipped = deliveryPercent >= 33 && deliveryPercent < 100;
  const isDelivered = deliveryPercent === 100;

  return (
    <>
      <link rel="icon" type="image/svg+xml" href="/tracking-favicon.png" />
      <title>Tracking</title>

      <Header cart={cart} />

      <div className="tracking-page">
        <div className="order-tracking">
          <Link className="back-to-orders-link link-primary" to="/orders">
            View all orders
          </Link>

          <div className="delivery-date">
            {isDelivered ? 'Delivered on' : 'Arriving on'}{' '}
            {dayjs(orderProduct.estimatedDeliveryTimeMs).format(
              'dddd, MMMM D'
            )}
          </div>

          <div className="product-info">
            {orderProduct.product.name}
          </div>

          <div className="product-info">
            Quantity: {orderProduct.quantity}
          </div>

          <img
            className="product-image"
            src={orderProduct.product.image}
            alt={orderProduct.product.name}
          />

          <div className="progress-labels-container">
            <div className={`progress-label ${isPreparing ? 'current-status' : ''}`}>
              Preparing
            </div>

            <div className={`progress-label ${isShipped ? 'current-status' : ''}`}>
              Shipped
            </div>

            <div className={`progress-label ${isDelivered ? 'current-status' : ''}`}>
              Delivered
            </div>
          </div>

          <div className="progress-bar-container">
            <div
              className="progress-bar"
              style={{ width: `${deliveryPercent}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
