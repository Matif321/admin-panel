const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const formatResponse = require('../utils/responseFormatter');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
  // 1. Filtering & Search Setup
  const keyword = req.query.keyword
    ? {
        name: {
          $regex: req.query.keyword,
          $options: 'i', // Case insensitive
        },
      }
    : {};

  const filters = { ...keyword };

  // Exact Category Filter
  if (req.query.category) {
    filters.category = req.query.category;
  }

  // Price Filters
  if (req.query.minPrice || req.query.maxPrice) {
    filters.price = {};
    if (req.query.minPrice) filters.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filters.price.$lte = Number(req.query.maxPrice);
  }

  // 2. Pagination Setup
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // 3. Sorting Setup (default: latest first)
  let sortParams = { createdAt: -1 };
  if (req.query.sort) {
    // e.g. ?sort=price,-createdAt
    const sortBy = req.query.sort.split(',').join(' ');
    sortParams = sortBy;
  }

  const count = await Product.countDocuments(filters);
  const products = await Product.find(filters)
    .sort(sortParams)
    .skip(skip)
    .limit(limit);

  return formatResponse(res, 200, true, 'Products fetched successfully', {
    products,
    page,
    pages: Math.ceil(count / limit),
    total: count,
  });
});

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return formatResponse(res, 404, false, 'Product not found');
  }

  return formatResponse(res, 200, true, 'Product retrieved successfully', product);
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = asyncHandler(async (req, res, next) => {
  // If file uploaded via Multer, map path to productImage
  if (req.file) {
    req.body.productImage = `/uploads/products/${req.file.filename}`;
  }

  const product = await Product.create(req.body);

  return formatResponse(res, 201, true, 'Product created successfully', product);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = asyncHandler(async (req, res, next) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return formatResponse(res, 404, false, 'Product not found');
  }

  // If a new image was uploaded, update the path
  if (req.file) {
    req.body.productImage = `/uploads/products/${req.file.filename}`;
  }

  // Update fields and utilize pre-save hooks
  Object.keys(req.body).forEach((key) => {
    product[key] = req.body[key];
  });

  product = await product.save();

  return formatResponse(res, 200, true, 'Product updated successfully', product);
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return formatResponse(res, 404, false, 'Product not found');
  }

  await product.deleteOne();

  return formatResponse(res, 200, true, 'Product deleted successfully', {});
});
