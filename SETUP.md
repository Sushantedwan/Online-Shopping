# Online Shopping Platform – Setup Instructions

MERN stack (MongoDB, Express, React, Node.js) with three roles: **Admin**, **Vendor**, **User (Customer)**.

---

## Prerequisites

- **Node.js** (v18+)
- **MongoDB** (local or MongoDB Atlas)
- **npm** or **yarn**

---

## 1. Backend Setup

### 1.1 Install dependencies

```bash
cd backend
npm install
```

### 1.2 Environment variables

Copy the example env and edit:

```bash
copy .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/online-shopping
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

- Use your MongoDB connection string (e.g. Atlas: `mongodb+srv://user:pass@cluster.mongodb.net/online-shopping`).
- Set a strong `JWT_SECRET` in production.

### 1.3 Seed sample data (admin, vendor, user + products)

```bash
npm run seed
```

### 1.4 Run the backend

```bash
npm run dev
```

Server runs at **http://localhost:5000**.  
Health: **http://localhost:5000/api/health**

---

## 2. Frontend Setup

### 2.1 Install dependencies

```bash
cd frontend
npm install
```

### 2.2 Environment (optional)

For local dev, the Vite proxy sends `/api` and `/uploads` to the backend. No `.env` is required.

To point to another API:

```bash
copy .env.example .env
```

Set in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 2.3 Run the frontend

```bash
npm run dev
```

App runs at **http://localhost:5173**.

---

## 3. Sample Test Credentials (after seed)

| Role   | Email             | Password  |
|--------|-------------------|-----------|
| Admin  | admin@example.com | admin123  |
| Vendor | vendor@example.com| vendor123 |
| User   | user@example.com  | user123   |

---

## 4. Quick Test Flow

1. **User:** Login as `user@example.com` → Browse products → Add to cart → Checkout (COD) → View orders.
2. **Vendor:** Login as `vendor@example.com` → Add/Edit products → View orders → Update item status (Packed/Shipped).
3. **Admin:** Login as `admin@example.com` → View analytics → Manage users/vendors (block/unblock) → Approve/Reject products → Manage order status.

---

## 5. API Routes Summary

- **Auth:** `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- **Products (public):** `/api/products`, `/api/products/categories`, `/api/products/:id`
- **User (customer):** `/api/users/profile`, `/api/users/cart`, `/api/users/orders` (see `API_ROUTES.md` for full list)
- **Vendor:** `/api/vendor/products`, `/api/vendor/orders`
- **Admin:** `/api/admin/analytics`, `/api/admin/users`, `/api/admin/vendors`, `/api/admin/products`, `/api/admin/orders`

Full reference: **API_ROUTES.md**

---

## 6. Production Notes

- Set `NODE_ENV=production`.
- Use a strong `JWT_SECRET` and secure MongoDB URI.
- Configure CORS `CLIENT_URL` to your frontend domain.
- Serve frontend build (e.g. `npm run build` in `frontend`) with a static server or reverse proxy.
- Optionally serve backend uploads via CDN or object storage (e.g. Cloudinary) instead of local `uploads/`.
