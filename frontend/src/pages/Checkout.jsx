import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userAPI } from '../services/api.js';

export default function Checkout() {
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const shippingAddress = address.trim()
        ? { street: address.trim(), city: '', state: '', zip: '' }
        : undefined;
      await userAPI.createOrder({ shippingAddress });
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className="mb-4">Checkout</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit} className="mb-3">
        <div className="mb-3">
          <label className="form-label">Shipping address (optional)</label>
          <textarea className="form-control" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, city, state, zip" />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Placing order...' : 'Place order'}
        </button>
        <Link to="/cart" className="btn btn-outline-secondary ms-2">Back to cart</Link>
      </form>
    </>
  );
}
