const express = require('express');
const {
  recordPayment,
  getPayments,
  updatePaymentStatus
} = require('../controllers/paymentController');
const { protect, admin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
  .post(protect, recordPayment)
  .get(protect, admin, getPayments);

router.route('/:id')
  .put(protect, admin, updatePaymentStatus);

module.exports = router;
