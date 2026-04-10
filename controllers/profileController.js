const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Get logged in user profile
// @route   GET /api/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.status(200).json({ success: true, message: 'Profile retrieved', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) { return res.status(404).json({ success: false, message: 'User not found' }); }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    const updatedUser = await user.save();
    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: { _id: updatedUser._id, name: updatedUser.name, email: updatedUser.email }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Security (Password)
// @route   PUT /api/settings/security
// @access  Private
exports.updateSecurity = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    
    if (!(await user.matchPassword(oldPassword))) {
        return res.status(401).json({ success: false, message: 'Incorrect old password' });
    }
    
    user.password = newPassword;
    await user.save(); // Will hash the new password via pre-save hook
    res.status(200).json({ success: true, message: 'Password updated successfully', data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Notifications (Mock)
// @route   PUT /api/settings/notifications
// @access  Private
exports.updateNotifications = async (req, res, next) => {
  try {
    // Assume we update a metadata field in User or Settings model. Mocking for demonstration.
    res.status(200).json({
        success: true, 
        message: 'Notification preferences updated',
        data: {
             emailNotifications: req.body.emailNotifications || true,
             pushNotifications: req.body.pushNotifications || false
        }
    });
  } catch (error) {
     res.status(500).json({ success: false, message: error.message });
  }
};
