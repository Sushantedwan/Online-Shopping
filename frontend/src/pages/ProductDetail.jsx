import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsAPI } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { userAPI } from '../services/api.js';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const IMG_BASE = API_BASE.replace(/\/api$/, '') || '';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    productsAPI
      .getProductById(id)
      .then(({ data }) => setProduct(data.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'user') {
      setMessage('Please log in as a customer to add to cart.');
      return;
    }
    setMessage('');
    try {
      await userAPI.addToCart({ productId: id, quantity });
      setMessage('Added to cart.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add to cart.');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="alert alert-warning">
        Product not found. <Link to="/">Back to home</Link>
      </div>
    );
  }

  const imageUrl = product.images?.[0]
    ? (product.images[0].startsWith('http') ? product.images[0] : `${IMG_BASE}${product.images[0]}`)
    : null;

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item active">{product.name}</li>
        </ol>
      </nav>
      <div className="row">
        <div className="col-md-5 mb-3">
          <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
            {imageUrl ? (
              <img src={imageUrl} alt={product.name} className="img-fluid" style={{ maxHeight: 300, objectFit: 'contain' }} />
            ) : (
              <span className="text-muted">No image</span>
            )}
          </div>
        </div>
        <div className="col-md-7">
          <h2>{product.name}</h2>
          <p className="text-muted">{product.category} {product.brand && `· ${product.brand}`}</p>
          <p className="fs-4 fw-bold">${Number(product.price).toFixed(2)}</p>
          <p className="mb-4">{product.description}</p>
          {user?.role === 'user' && (
            <form onSubmit={handleAddToCart} className="d-flex align-items-center gap-2 flex-wrap">
              <input
                type="number"
                min="1"
                max={product.stock || 99}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                className="form-control w-auto"
                style={{ maxWidth: 80 }}
              />
              <button type="submit" className="btn btn-primary">Add to cart</button>
            </form>
          )}
          {message && <p className="mt-2 text-success">{message}</p>}
          {user?.role !== 'user' && !user && (
            <p className="text-muted">Log in as a customer to add to cart.</p>
          )}
        </div>
      </div>
    </>
  );
}
