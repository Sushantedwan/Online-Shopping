import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">Shop</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="nav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
              {user?.role === 'user' && (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/cart">Cart</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/orders">Orders</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/profile">Profile</Link></li>
                </>
              )}
              {user?.role === 'vendor' && (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/vendor">Dashboard</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/vendor/products">Products</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/vendor/orders">Orders</Link></li>
                </>
              )}
              {user?.role === 'admin' && (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/admin">Dashboard</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/users">Users</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/vendors">Vendors</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/products">Products</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/orders">Orders</Link></li>
                </>
              )}
            </ul>
            <ul className="navbar-nav">
              {user ? (
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false" onClick={(e) => e.preventDefault()}>
                    {user.name} ({user.role})
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    {user.role === 'user' && <li><Link className="dropdown-item" to="/profile">Profile</Link></li>}
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
                        Logout
                      </button>
                    </li>
                  </ul>
                </li>
              ) : (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/register">Register</Link></li>
                </>
              )}
            </ul>
          </div>

        </div>
      </nav>
      <main className="container py-4 flex-grow-1">
        {title && <h2 className="mb-4">{title}</h2>}
        <div className="w-100"><Outlet /></div>
      </main>
    </div>
  );
}
