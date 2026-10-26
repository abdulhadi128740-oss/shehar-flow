const express = require('express');
const router = express.Router();
const {
  getUsers,
  createUser,
  updateUserRole,
  updateMyCity,
  deleteUser,
} = require('../controllers/user.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.put('/me/city', protect, updateMyCity);

router.get('/', protect, adminOnly, getUsers);
router.post('/', protect, adminOnly, createUser);
router.put('/:id/role', protect, adminOnly, updateUserRole);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
