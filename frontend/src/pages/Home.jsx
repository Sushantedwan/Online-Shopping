import { useState, useEffect } from 'react';
import { productsAPI } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    productsAPI
      .getProducts()
      .then(({ data }) => setProducts(data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load products'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-warning">
        {error}. Make sure the backend is running on port 5000.
      </div>
    );
  }

  return (
    <>
      <h2 className="mb-4">Products</h2>
      {products.length === 0 ? (
        <p className="text-muted">No products yet. Add products as a vendor or run the backend seed.</p>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}
