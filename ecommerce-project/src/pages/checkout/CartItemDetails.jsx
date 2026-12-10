
import axios from 'axios';
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function CartItemDetails({ cartItem, loadCart }) {
  const [updating, setUpdating] = useState(false);
  const [quantity, setQuantity] = useState(cartItem.quantity);
  const [error, setError] = useState('');

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('token')}`
  });

  const deleteCartItem = async () => {
    try {
      setError('');

      await axios.delete(
        `${API_URL}/cart-items/${cartItem.productId}`,
        { headers: getHeaders() }
      );

      await loadCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete this item.');
    }
  };

  const newQuantity = async () => {
    if (!updating) {
      setUpdating(true);
      return;
    }

    const newValue = Number(quantity);

    if (!Number.isInteger(newValue) || newValue < 1 || newValue > 10) {
      setError('Quantity must be between 1 and 10.');
      return;
    }

    try {
      setError('');

      await axios.put(
        `${API_URL}/cart-items/${cartItem.productId}`,
        { quantity: newValue },
        { headers: getHeaders() }
      );

      await loadCart();
      setUpdating(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update quantity.');
    }
  };

  const cancelUpdate = () => {
    setQuantity(cartItem.quantity);
    setUpdating(false);
    setError('');
  };

  return (
    <>
      <img
        className="product-image"
        src={cartItem.product.image}
        alt={cartItem.product.name}
      />

      <div className="cart-item-details">
        <div className="product-name">
          {cartItem.product.name}
        </div>

        <div className="product-price">
          ${(cartItem.product.priceCents / 100).toFixed(2)}
        </div>

        <div className="product-quantity">
          <span>
            {updating ? (
              <>
                Quantity:{' '}
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="new-quantity"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') newQuantity();
                    if (event.key === 'Escape') cancelUpdate();
                  }}
                />
              </>
            ) : (
              <span className="quantity-label">
                Quantity: {cartItem.quantity}
              </span>
            )}
          </span>

          <span
            className="update-quantity-link link-primary"
            onClick={newQuantity}
          >
            {updating ? 'Save' : 'Update'}
          </span>

          {updating && (
            <span
              className="update-quantity-link link-primary"
              onClick={cancelUpdate}
            >
              Cancel
            </span>
          )}

          <span
            className="delete-quantity-link link-primary"
            onClick={deleteCartItem}
          >
            Delete
          </span>
        </div>

        {error && <p className="auth-error">{error}</p>}
      </div>
    </>
  );
}
