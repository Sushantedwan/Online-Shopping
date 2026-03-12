# API Routes Reference

Base URL: `http://localhost:5000/api` (or `/api` when using frontend proxy)

All protected routes require header: `Authorization: Bearer <token>`

---

## Auth (`/api/auth`)

| Method | Endpoint   | Auth | Description        |
|--------|------------|------|--------------------|
| POST   | /register  | No   | Register User or Vendor (body: name, email, password, role?, phone?) |
| POST   | /login     | No   | Login (body: email, password) |
| GET    | /me        | Yes  | Get current user profile |

---

## Products – Public (`/api/products`)

| Method | Endpoint     | Auth | Description |
|--------|--------------|------|-------------|
| GET    | /            | No   | List products (query: page, limit, keyword, category, minPrice, maxPrice, approved) |
| GET    | /categories  | No   | List categories |
| GET    | /:id         | No   | Get product by ID |

---

## Users – Customer (`/api/users`)  
*Requires role: user*

| Method | Endpoint        | Description |
|--------|-----------------|-------------|
| PUT    | /profile        | Update profile (body: name?, phone?, address?) |
| GET    | /cart           | Get cart |
| POST   | /cart           | Add to cart (body: productId, quantity?) |
| PUT    | /cart           | Update cart item (body: productId, quantity) |
| DELETE | /cart/:productId| Remove item from cart |
| DELETE | /cart           | Clear cart |
| POST   | /orders         | Create order from cart (body: shippingAddress?) |
| GET    | /orders         | Get my orders |
| GET    | /orders/:id     | Get order by ID |

---

## Vendor (`/api/vendor`)  
*Requires role: vendor*

| Method | Endpoint                    | Description |
|--------|-----------------------------|-------------|
| GET    | /products                   | List my products (query: page, limit) |
| POST   | /products                   | Add product (multipart: name, description, price, category, brand?, stock?, images?) |
| PUT    | /products/:id               | Update product (multipart) |
| DELETE | /products/:id               | Delete product |
| PATCH  | /products/:id/stock         | Update stock (body: stock) |
| GET    | /orders                     | List orders containing my products |
| PATCH  | /orders/:orderId/items/:productId | Update item status (body: itemStatus: packed \| shipped) |

---

## Admin (`/api/admin`)  
*Requires role: admin*

| Method | Endpoint           | Description |
|--------|--------------------|-------------|
| GET    | /analytics         | Get stats (totalUsers, totalVendors, totalProducts, totalOrders, totalRevenue) |
| GET    | /users             | List all users (customers) |
| GET    | /vendors           | List all vendors |
| PATCH  | /users/:id/block   | Block or unblock user/vendor |
| GET    | /products          | List all products (query: page, limit, status?) |
| PATCH  | /products/:id/approval | Approve or reject product (body: approvalStatus: approved \| rejected) |
| GET    | /orders            | List all orders |
| PATCH  | /orders/:id/status | Update order status (body: orderStatus) |

---

## Status Codes

- `200` – Success
- `201` – Created
- `400` – Bad request / validation error
- `401` – Unauthorized (no or invalid token)
- `403` – Forbidden (wrong role or blocked)
- `404` – Not found
- `500` – Server error

---

## Response Format

Success: `{ success: true, message?: string, data?: any }`  
Error: `{ success: false, message: string }`
