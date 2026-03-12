import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

/**
 * Get current user's cart (populated)
 */
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock approvalStatus');
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const items = cart.items.map((item) => ({
      product: item.product,
      name: item.product?.name,
      price: item.price,
      quantity: item.quantity,
      _id: item._id,
    }));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    res.json({
      success: true,
      data: {
        _id: cart._id,
        items,
        totalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add to cart (body: productId, quantity?)
 */
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required.' });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    if (product.approvalStatus !== 'approved') {
      return res.status(400).json({ success: false, message: 'Product is not available.' });
    }
    if (product.stock < (quantity || 1)) {
      return res.status(400).json({ success: false, message: `Insufficient stock. Available: ${product.stock}.` });
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const qty = Math.max(1, Number(quantity) || 1);
    const existing = cart.items.find((i) => i.product.toString() === productId);
    if (existing) {
      const newQty = existing.quantity + qty;
      if (product.stock < newQty) {
        return res.status(400).json({ success: false, message: `Insufficient stock. Available: ${product.stock}.` });
      }
      existing.quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity: qty, price: product.price });
    }
    await cart.save();
    const populated = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
    const items = populated.items.map((item) => ({
      product: item.product,
      name: item.product?.name,
      price: item.price,
      quantity: item.quantity,
      _id: item._id,
    }));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    res.json({
      success: true,
      message: 'Added to cart.',
      data: { _id: populated._id, items, totalAmount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update cart item quantity (body: productId, quantity)
 */
export const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'productId and quantity are required.' });
    }
    const qty = Math.max(0, Number(quantity));
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || !cart.items?.length) {
      return res.status(404).json({ success: false, message: 'Cart not found or empty.' });
    }
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not in cart.' });
    }
    if (qty === 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      if (product && product.stock < qty) {
        return res.status(400).json({ success: false, message: `Insufficient stock. Available: ${product.stock}.` });
      }
      item.quantity = qty;
    }
    await cart.save();
    const populated = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
    const items = populated.items.map((i) => ({
      product: i.product,
      name: i.product?.name,
      price: i.price,
      quantity: i.quantity,
      _id: i._id,
    }));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    res.json({
      success: true,
      data: { _id: populated._id, items, totalAmount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove item from cart (params: productId)
 */
export const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await cart.save();
    const populated = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price images stock');
    const items = (populated?.items || []).map((i) => ({
      product: i.product,
      name: i.product?.name,
      price: i.price,
      quantity: i.quantity,
      _id: i._id,
    }));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    res.json({
      success: true,
      data: { _id: populated?._id, items, totalAmount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Clear cart
 */
export const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ success: true, message: 'Cart cleared.', data: { items: [], totalAmount: 0 } });
  } catch (error) {
    next(error);
  }
}
