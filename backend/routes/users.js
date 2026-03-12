import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { updateProfile } from '../controllers/userController.js';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cartController.js';
import {
  createOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/orderController.js';

const router = express.Router();

router.use(protect);

// Profile – any logged-in user
router.patch('/profile', updateProfile);

// Cart & orders – customers only
router.use(authorize('user'));

router.get('/cart', getCart);
router.post('/cart', addToCart);
router.put('/cart', updateCartItem);
router.delete('/cart/:productId', removeFromCart);
router.delete('/cart', clearCart);

router.post('/orders', createOrder);
router.get('/orders', getMyOrders);
router.get('/orders/:id', getOrderById);

export default router;
