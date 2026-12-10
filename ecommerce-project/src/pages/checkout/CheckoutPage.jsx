
import axios from 'axios';
import { useState, useEffect } from 'react';
import { CheckoutHeader } from './CheckoutHeader';
import { OrderSummary } from '../orders/OrderSummary';
import { PaymentSummary } from './PaymentSummary';
import './CheckoutHeader.css';
import './CheckoutPage.css';
import '../../component/header.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function CheckoutPage({ cart, loadCart }) {
  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState(null);

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/delivery-options?expand=estimatedDeliveryTime`
        );

        setDeliveryOptions(response.data);
      } catch (error) {
        console.error('Could not load delivery options:', error);
      }
    };

    fetchCheckoutData();
  }, []);

  useEffect(() => {
    const fetchPaymentData = async () => {
      const token = localStorage.getItem('token');

      if (!token) return;

      try {
        const response = await axios.get(
          `${API_URL}/payment-summary`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setPaymentSummary(response.data);
      } catch (error) {
        console.error('Could not load payment summary:', error);
      }
    };

    fetchPaymentData();
  }, [cart]);

  return (
    <>
      <link rel="icon" type="image/svg+xml" href="/cart-favicon.png" />
      <title>Checkout</title>

      <CheckoutHeader cart={cart} />

      <div className="checkout-page">
        <div className="page-title">Review your order</div>

        <div className="checkout-grid">
          <OrderSummary
            cart={cart}
            deliveryOptions={deliveryOptions}
            loadCart={loadCart}
          />

          <PaymentSummary
            paymentSummary={paymentSummary}
            loadCart={loadCart}
          />
        </div>
      </div>
    </>
  );
}
