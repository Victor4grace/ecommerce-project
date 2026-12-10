
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Header } from '../../component/Header';
import { ProductGrid } from './ProductsGrid';
import './HomePage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function HomePage({ cart, loadCart }) {
  const [products, setProducts] = useState([]);
  const [searchParams] = useSearchParams();

  const search = searchParams.get('search');

  useEffect(() => {
    const getHomeData = async () => {
      try {
        const url = search
          ? `${API_URL}/products?search=${encodeURIComponent(search)}`
          : `${API_URL}/products`;

        const response = await axios.get(url);
        setProducts(response.data);
      } catch (error) {
        console.error('Could not load products:', error);
      }
    };

    getHomeData();
  }, [search]);

  return (
    <>
      <title>Ecommerce Project</title>
      <Header cart={cart} />

      <div className="home-page">
        <ProductGrid products={products} loadCart={loadCart} />
      </div>
    </>
  );
}
