import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getAnalytics,
  getAllUsers,
  getAllVendors,
  toggleBlockUser,
  getAllProducts,
  setProductApproval,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/adminController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.get('/vendors', getAllVendors);
router.patch('/users/:id/block', toggleBlockUser);
router.get('/products', getAllProducts);
router.patch('/products/:id/approval', setProductApproval);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

export default router;
