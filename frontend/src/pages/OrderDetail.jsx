import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userAPI } from '../services/api.js';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getOrder(id).then(({ data }) => setOrder(data.data)).catch(() => setOrder(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
  if (!order) return <div className="alert alert-warning">Order not found.</div>;

  return (
    <>
      <p><strong>Order:</strong> {order._id.slice(-12)} | <strong>Status:</strong> {order.orderStatus} | <strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
      <p><strong>Shipping:</strong> {[order.shippingAddress?.street, order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.zip].filter(Boolean).join(', ') || 'N/A'}</p>
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Item Status</th>
            </tr>
          </thead>
          <tbody>
            {order.products?.map((item) => (
              <tr key={item.product?._id}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>${Number(item.price).toFixed(2)}</td>
                <td>{item.itemStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fw-bold">Total: ${Number(order.totalAmount).toFixed(2)} (COD)</p>
      <Link to="/orders" className="btn btn-outline-secondary">Back to Orders</Link>
    </>
  );
}
