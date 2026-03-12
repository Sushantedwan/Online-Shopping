import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

/**
 * Create order from cart (User)
 */
export const createOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || !cart.items?.length) {
      return res.status(400).json({ success: false, message: 'Cart is empty.' });
    }
    const orderItems = [];
    let totalAmount = 0;
    for (const item of cart.items) {
      const product = item.product;
      if (!product) continue;
      if (product.approvalStatus !== 'approved') {
        return res.status(400).json({
          success: false,
          message: `Product "${product.name}" is not available for purchase.`,
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
        });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: item.price,
        vendor: product.vendor,
        itemStatus: 'pending',
      });
      totalAmount += item.price * item.quantity;
    }
    const order = await Order.create({
      user: req.user._id,
      products: orderItems,
      totalAmount,
      paymentMethod: 'COD',
      shippingAddress: req.body.shippingAddress || req.user.address,
    });
    // Decrease stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    const populated = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('products.product', 'name images');
    res.status(201).json({ success: true, message: 'Order placed successfully.', data: populated });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user's orders
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('products.product', 'name images')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single order by ID (owner or admin/vendor)
 */
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone address')
      .populate('products.product', 'name images');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isVendorInOrder = order.products.some(
      (p) => p.vendor && p.vendor.toString() === req.user._id.toString()
    );
    if (!isOwner && !isAdmin && !isVendorInOrder) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
