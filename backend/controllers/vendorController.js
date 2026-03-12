import Product from '../models/Product.js';
import Order from '../models/Order.js';

/**
 * Get current vendor's products
 */
export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ vendor: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

/**
 * Create product (vendor)
 */
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, brand, stock } = req.body;
    const images = req.files?.map((f) => `/uploads/${f.filename}`) || req.body.images || [];
    const product = await Product.create({
      name,
      description,
      price,
      category,
      brand: brand || undefined,
      stock: stock ?? 0,
      images,
      vendor: req.user._id,
    });
    res.status(201).json({ success: true, message: 'Product created. Pending admin approval.', data: product });
  } catch (err) {
    next(err);
  }
};

/**
 * Update product (vendor - own only)
 */
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, vendor: req.user._id });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    const allowed = ['name', 'description', 'price', 'category', 'brand', 'stock'];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) product[key] = req.body[key];
    });
    if (req.files?.length) {
      product.images = [...(product.images || []), ...req.files.map((f) => `/uploads/${f.filename}`)];
    }
    await product.save();
    res.json({ success: true, message: 'Product updated.', data: product });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete product (vendor - own only)
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, vendor: req.user._id });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};

/**
 * Get orders containing current vendor's products
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ 'products.vendor': req.user._id })
      .populate('user', 'name email')
      .populate('products.product', 'name images')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};
