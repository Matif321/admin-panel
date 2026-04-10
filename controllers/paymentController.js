const Payment = require('../models/Payment');
const Order = require('../models/Order');

// @desc    Record a new payment
// @route   POST /api/payments
// @access  Private
exports.recordPayment = async (req, res, next) => {
  try {
    const { orderId, amount, paymentMethod, status, transactionId } = req.body;

    // Validate if order exists
    const order = await Order.findById(orderId);
    if (!order) {
       return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const payment = await Payment.create({
      order: orderId,
      user: req.user._id,
      amount,
      paymentMethod,
      status: status || 'Completed',
      transactionId
    });

    if (payment.status === 'Completed') {
        order.isPaid = true;
        order.paidAt = Date.now();
        await order.save();
    }

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: payment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private/Admin
exports.getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find().populate('user', 'name email').populate('order', 'totalPrice status');
    
    res.status(200).json({
      success: true,
      message: 'Payments retrieved successfully',
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update payment status (Refund/Completed)
// @route   PUT /api/payments/:id
// @access  Private/Admin
exports.updatePaymentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!status || !['Completed', 'Pending', 'Refunded'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
        return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    payment.status = status;
    await payment.save();

    // Cascading order status
    if (status === 'Refunded') {
        const order = await Order.findById(payment.order);
        if (order) {
            order.isPaid = false; 
            await order.save();
        }
    }

    res.status(200).json({
      success: true,
      message: 'Payment status updated',
      data: payment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
