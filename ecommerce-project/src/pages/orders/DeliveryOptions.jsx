
import dayjs from 'dayjs';
import axios from 'axios';
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function DeliveryOptions({ cartItem, deliveryOptions, loadCart }) {
  const [error, setError] = useState('');

  const updateDeliveryOption = async (deliveryOptionId) => {
    try {
      setError('');

      const token = localStorage.getItem('token');

      await axios.put(
        `${API_URL}/cart-items/${cartItem.productId}`,
        { deliveryOptionId },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      await loadCart();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not update delivery option.'
      );
    }
  };

  return (
    <div className="delivery-options">
      <div className="delivery-options-title">
        Choose a delivery option:
      </div>

      {deliveryOptions.map((deliveryOption) => {
        let priceString = 'FREE Shipping';

        if (deliveryOption.priceCents > 0) {
          priceString = `$${(
            deliveryOption.priceCents / 100
          ).toFixed(2)} - Shipping`;
        }

        return (
          <div
            key={deliveryOption.id}
            className="delivery-option"
            onClick={() => updateDeliveryOption(deliveryOption.id)}
          >
            <input
              type="radio"
              checked={deliveryOption.id === cartItem.deliveryOptionId}
              onChange={() => updateDeliveryOption(deliveryOption.id)}
              className="delivery-option-input"
              name={`delivery-option-${cartItem.productId}`}
            />

            <div>
              <div className="delivery-option-date">
                {dayjs(
                  deliveryOption.estimatedDeliveryTimeMs
                ).format('dddd, MMMM D')}
              </div>

              <div className="delivery-option-price">
                {priceString}
              </div>
            </div>
          </div>
        );
      })}

      {error && <p className="auth-error">{error}</p>}
    </div>
  );
}
