const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, admin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.route('/')
  .get(getProducts)
  // Use upload.single('productImage') to handle the form-data file
  .post(protect, admin, upload.single('productImage'), createProduct);

router.route('/:id')
  .get(getProduct)
  // Use upload.single('productImage') to allow replacing the image
  .put(protect, admin, upload.single('productImage'), updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;
