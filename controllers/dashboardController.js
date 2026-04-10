const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get Dashboard Statistics
// @route   GET /api/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    // We use Promise.all to run all these database queries concurrently, greatly improving response time.
    const [totalOrders, totalProducts, totalCustomers, revenueData] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }), // Only count customers, not admins
      // Aggregation pipeline to calculate exact revenue from delivered/completed orders
      Order.aggregate([
        { $match: { isPaid: true } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
      ])
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    res.status(200).json({
      success: true,
      message: 'Dashboard stats retrieved',
      data: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
