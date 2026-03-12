import Product from '../models/Product.js';

/**
 * Get all products (public - only approved)
 * Query: category, search, page, limit
 */
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const filter = { approvalStatus: 'approved' };

    if (category) filter.category = category;
    if (search) filter.$text = { $search: search };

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
 * Get single product by ID (public - only if approved)
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      approvalStatus: 'approved',
    })
      .populate('vendor', 'name email')
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

/**
 * Get distinct categories (from approved products)
 */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category', {
      approvalStatus: 'approved',
    });
    res.json({ success: true, data: categories.sort() });
  } catch (err) {
    next(err);
  }
};
