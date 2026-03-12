import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

/**
 * Get dashboard analytics (counts, revenue)
 */
export const getAnalytics = async (req, res, next) => {
  try {
    const [userCount, vendorCount, productCount, orderCount, revenueResult] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'vendor' }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { orderStatus: { $in: ['delivered', 'shipped', 'processing', 'pending'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.total ?? 0;

    res.json({
      success: true,
      data: {
        users: userCount,
        vendors: vendorCount,
        products: productCount,
        orders: orderCount,
        totalRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all users (paginated)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all vendors
 */
export const getAllVendors = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [vendors, total] = await Promise.all([
      User.find({ role: 'vendor' }).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      User.countDocuments({ role: 'vendor' }),
    ]);

    res.json({
      success: true,
      data: vendors,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Toggle user block (admin)
 */
export const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot block an admin.' });
    }
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({
      success: true,
      data: { _id: user._id, isBlocked: user.isBlocked },
      message: user.isBlocked ? 'User blocked.' : 'User unblocked.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all products (admin - all approval statuses)
 */
export const getAllProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, approvalStatus } = req.query;
    const filter = {};
    if (approvalStatus) filter.approvalStatus = approvalStatus;

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('vendor', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Set product approval status (pending | approved | rejected)
 */
export const setProductApproval = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Use: pending, approved, or rejected.' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: status },
      { new: true }
    ).populate('vendor', 'name email');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, data: product, message: `Product ${status}.` });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all orders (admin)
 */
export const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, orderStatus } = req.query;
    const filter = {};
    if (orderStatus) filter.orderStatus = orderStatus;

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .populate('products.vendor', 'name email')
        .populate('products.product', 'name images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update order status (pending | processing | shipped | delivered | cancelled)
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Use: ${validStatuses.join(', ')}.`,
      });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('products.vendor', 'name email')
      .populate('products.product', 'name images');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    res.json({ success: true, data: order, message: `Order status set to ${status}.` });
  } catch (err) {
    next(err);
  }
};
