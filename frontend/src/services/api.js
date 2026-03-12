import axios from 'axios';

// Use proxy path in dev, or set VITE_API_URL (e.g. http://localhost:5000/api) to hit backend directly
const baseURL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  getMe: () => api.get('/auth/me'),
  login: (body) => api.post('/auth/login', body),
  register: (body) => api.post('/auth/register', body),
};

export const productsAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  getCategories: () => api.get('/products/categories'),
};

export const userAPI = {
  updateProfile: (body) => api.patch('/users/profile', body),
  getCart: () => api.get('/users/cart'),
  addToCart: (body) => api.post('/users/cart', body),
  updateCart: (body) => api.put('/users/cart', body),
  removeFromCart: (productId) => api.delete(`/users/cart/${productId}`),
  clearCart: () => api.delete('/users/cart'),
  getOrders: () => api.get('/users/orders'),
  getOrder: (id) => api.get(`/users/orders/${id}`),
  createOrder: (body) => api.post('/users/orders', body),
};

export default api;
