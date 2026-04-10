const express = require('express');
const {
  getUsers,
  getUser,
  updateUserStatus,
  deleteUser,
} = require('../controllers/userController');
const { protect, admin } = require('../middlewares/authMiddleware');

const router = express.Router();

// All user routes are protected and require admin privileges
router.use(protect);
router.use(admin);

router.route('/').get(getUsers);

router.route('/:id')
  .get(getUser)
  .put(updateUserStatus)
  .delete(deleteUser);

module.exports = router;
