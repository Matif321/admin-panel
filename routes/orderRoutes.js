const express = require('express');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const { protect, admin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .post(protect, createOrder)
  .get(protect, admin, getOrders);

router.route('/:id')
  .get(protect, getOrderById)
  // Re-mapped route to match requested REST PUT /api/orders/:id
  .put(protect, admin, updateOrderStatus)
  .delete(protect, admin, deleteOrder); 

module.exports = router;
