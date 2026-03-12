import { Link } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const IMG_BASE = API_BASE.replace(/\/api$/, '') || '';

export default function ProductCard({ product }) {
  const imageUrl = product.images?.[0]
    ? (product.images[0].startsWith('http') ? product.images[0] : `${IMG_BASE}${product.images[0]}`)
    : null;

  return (
    <div className="card h-100 shadow-sm">
      <Link to={`/product/${product._id}`} className="text-decoration-none text-dark">
        <div className="card-img-top bg-light d-flex align-items-center justify-content-center" style={{ height: 180 }}>
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} className="img-fluid" style={{ maxHeight: 180, objectFit: 'contain' }} />
          ) : (
            <span className="text-muted">No image</span>
          )}
        </div>
        <div className="card-body">
          <h6 className="card-title">{product.name}</h6>
          <p className="card-text text-muted small mb-1">{product.category}</p>
          <p className="fw-bold mb-0">${Number(product.price).toFixed(2)}</p>
        </div>
      </Link>
    </div>
  );
}
