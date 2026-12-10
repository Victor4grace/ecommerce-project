
import { Fragment, useState } from 'react';
import dayjs from 'dayjs';
import axios from 'axios';
import { Link } from 'react-router';
import buy from '../../assets/images/icons/buy-again.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function OrderDetailsGrid({ order, loadCart }) {
  const orderId = order.id;
  const [error, setError] = useState('');

  return (
    <div className="order-details-grid">
      {order.products.map((orderProduct) => {
        const addMore = async () => {
          try {
            setError('');

            const token = localStorage.getItem('token');

            await axios.post(
              `${API_URL}/cart-items`,
              {
                productId: orderProduct.product.id,
                quantity: 1
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              }
            );

            await loadCart();
          } catch (err) {
            setError(
              err.response?.data?.message || 'Could not add product to cart.'
            );
          }
        };

        return (
          <Fragment key={orderProduct.product.id}>
            <div className="product-image-container">
              <img
                src={orderProduct.product.image}
                alt={orderProduct.product.name}
              />
            </div>

            <div className="product-details">
              <div className="product-name">
                {orderProduct.product.name}
              </div>

              <div className="product-delivery-date">
                Arriving on:{' '}
                {dayjs(orderProduct.estimatedDeliveryTimeMs).format('MMMM D')}
              </div>

              <div className="product-quantity">
                Quantity: {orderProduct.quantity}
              </div>

              <button
                className="buy-again-button button-primary"
                onClick={addMore}
              >
                <img className="buy-again-icon" src={buy} alt="" />
                <span className="buy-again-message">
                  Add to Cart
                </span>
              </button>
            </div>

            <div className="product-actions">
              <Link to={`/tracking/${orderId}/${orderProduct.product.id}`}>
                <button className="track-package-button button-secondary">
                  Track package
                </button>
              </Link>
            </div>
          </Fragment>
        );
      })}

      {error && <p className="auth-error">{error}</p>}
    </div>
  );
}
