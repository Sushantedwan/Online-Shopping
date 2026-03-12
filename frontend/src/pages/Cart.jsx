import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../services/api.js';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [updating, setUpdating] = useState(null);

  const loadCart = () => {
    userAPI
      .getCart()
      .then(({ data }) => setCart(data.data))
      .catch(() => setCart(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleUpdateQty = async (productId, quantity) => {
    if (quantity < 1) return;
    setUpdating(productId);
    setMessage('');
    try {
      const { data } = await userAPI.updateCart({ productId, quantity });
      setCart(data.data);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (productId) => {
    setUpdating(productId);
    setMessage('');
    try {
      const { data } = await userAPI.removeFromCart(productId);
      setCart(data.data);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Remove failed.');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (!cart || !cart.items?.length) {
    return (
      <>
        <h2 className="mb-4">Cart</h2>
        <p className="text-muted">Your cart is empty.</p>
        <Link to="/" className="btn btn-primary">Browse products</Link>
      </>
    );
  }

  return (
    <>
      <h2 className="mb-4">Cart</h2>
      {message && <div className="alert alert-info">{message}</div>}
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Qty</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cart.items.map((item) => {
              const pid = item.product?._id || item.product;
              const price = Number(item.price ?? item.product?.price ?? 0);
              const qty = item.quantity || 1;
              return (
                <tr key={pid}>
                  <td>{item.name || item.product?.name}</td>
                  <td>${price.toFixed(2)}</td>
                  <td>
                    <div className="input-group input-group-sm" style={{ width: 120 }}>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={updating === pid || qty <= 1}
                        onClick={() => handleUpdateQty(pid, qty - 1)}
                      >
                        −
                      </button>
                      <span className="input-group-text flex-grow-1 justify-content-center">{qty}</span>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={updating === pid}
                        onClick={() => handleUpdateQty(pid, qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>${(price * qty).toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      disabled={updating === pid}
                      onClick={() => handleRemove(pid)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="fw-bold">Total: ${Number(cart.totalAmount || 0).toFixed(2)}</p>
      <Link to="/checkout" className="btn btn-primary me-2">Proceed to checkout</Link>
      <Link to="/" className="btn btn-outline-secondary">Continue shopping</Link>
    </>
  );
}
