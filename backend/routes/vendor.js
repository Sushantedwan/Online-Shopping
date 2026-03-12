import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyOrders,
} from '../controllers/vendorController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('vendor'));

router.get('/products', getMyProducts);
router.post('/products', upload.array('images', 5), createProduct);
router.patch('/products/:id', upload.array('images', 5), updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getMyOrders);

export default router;
