const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/rbac');
const { getUsers, updateUserRole, inviteUser } = require('../controllers/user.controller');

// All user management routes require login AND admin role
router.get('/',           auth, requireAdmin, getUsers);
router.put('/:id/role',   auth, requireAdmin, updateUserRole);
router.post('/invite',    auth, requireAdmin, inviteUser);

module.exports = router;