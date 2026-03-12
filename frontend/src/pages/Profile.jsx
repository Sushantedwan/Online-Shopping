import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { userAPI } from '../services/api.js';

export default function Profile() {
  const { user, loadUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', address: { street: '', city: '', state: '', zip: '' } });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        address: {
          street: user.address?.street || '',
          city: user.address?.city || '',
          state: user.address?.state || '',
          zip: user.address?.zip || '',
        },
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const key = name.split('.')[1];
      setForm((f) => ({ ...f, address: { ...f.address, [key]: value } }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      await userAPI.updateProfile(form);
      setMessage('Profile updated.');
      loadUser();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card">
          <div className="card-body">
            <h5 className="card-title">Profile</h5>
            <p className="text-muted">{user?.email} ({user?.role})</p>
            {message && <div className={`alert ${message.includes('updated') ? 'alert-success' : 'alert-danger'}`}>{message}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-2">
                <label className="form-label">Name</label>
                <input name="name" className="form-control" value={form.name} onChange={handleChange} />
              </div>
              <div className="mb-2">
                <label className="form-label">Phone</label>
                <input name="phone" className="form-control" value={form.phone} onChange={handleChange} />
              </div>
              <label className="form-label">Address</label>
              <input name="address.street" className="form-control mb-2" placeholder="Street" value={form.address.street} onChange={handleChange} />
              <div className="row g-2 mb-2">
                <div className="col-6"><input name="address.city" className="form-control" placeholder="City" value={form.address.city} onChange={handleChange} /></div>
                <div className="col-3"><input name="address.state" className="form-control" placeholder="State" value={form.address.state} onChange={handleChange} /></div>
                <div className="col-3"><input name="address.zip" className="form-control" placeholder="ZIP" value={form.address.zip} onChange={handleChange} /></div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
