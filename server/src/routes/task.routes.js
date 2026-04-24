const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/rbac');
const {
  getTasks, createTask, updateTask,
  deleteTask, getFocusTasks, getAuditLog
} = require('../controllers/task.controller');

// All task routes are protected — auth runs on every one
router.get('/focus', auth, getFocusTasks);          // USP route — must be BEFORE /:id
router.get('/audit', auth, requireAdmin, getAuditLog);
router.get('/',      auth, getTasks);
router.post('/',     auth, createTask);
router.put('/:id',   auth, updateTask);
router.delete('/:id',auth, deleteTask);

module.exports = router;