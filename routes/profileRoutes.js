const express = require('express');
const {
  getProfile,
  updateProfile,
  updateSecurity,
  updateNotifications
} = require('../controllers/profileController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/profile')
  .get(protect, getProfile)
  .put(protect, updateProfile);

// Settings routes
router.put('/settings/security', protect, updateSecurity);
router.put('/settings/notifications', protect, updateNotifications);

module.exports = router;
