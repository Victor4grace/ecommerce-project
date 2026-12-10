
import { useState } from 'react';
import axios from 'axios';
import checkmark from '../../assets/images/icons/checkmark.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function Product({ product, loadCart }) {
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);
  const [error, setError] = useState('');

  const rating = product.rating;

  const addToCart = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in first.');
      return;
    }

    try {
      setError('');

      await axios.post(
        `${API_URL}/cart-items`,
        {
          productId: product.id,
          quantity
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      await loadCart();
      setAddedMessage(true);

      setTimeout(() => {
        setAddedMessage(false);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add product to cart.');
    }
  };

  const selectQuantity = (event) => {
    setQuantity(Number(event.target.value));
  };

  return (
    <div className="product-container" data-testid="product-container">
      <div className="product-image-container">
        <img
          className="product-image"
          data-testid="product-image"
          src={product.image}
          alt={product.name}
        />
      </div>

      <div className="product-name limit-text-to-2-lines">
        {product.name}
      </div>

      <div className="product-rating-container">
        <img
          className="product-rating-stars"
          data-testid="product-rating-stars-image"
          src={`images/ratings/rating-${rating.stars * 10}.png`}
          alt={`${rating.stars} stars`}
        />
        <div className="product-rating-count link-primary">
          {rating.count}
        </div>
      </div>

      <div className="product-price">
        ${(product.priceCents / 100).toFixed(2)}
      </div>

      <div className="product-quantity-container">
        <select value={quantity} onChange={selectQuantity}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
            <option key={number} value={number}>
              {number}
            </option>
          ))}
        </select>
      </div>

      <div className="product-spacer"></div>

      <div className="added-to-cart" style={{ opacity: addedMessage ? 1 : 0 }}>
        <img src={checkmark} alt="" />
        Added
      </div>

      {error && <p className="auth-error">{error}</p>}

      <button
        className="add-to-cart-button button-primary"
        data-testid="add-to-cart-button"
        onClick={addToCart}
      >
        Add to Cart
      </button>
    </div>
  );
}
