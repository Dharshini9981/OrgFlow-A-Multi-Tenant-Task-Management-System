const pool = require('../config/db');
const { assignPriority } = require('../services/priority.service');
const { logAction } = require('../services/audit.service');

// GET /api/tasks
const getTasks = async (req, res) => {
  const { id: user_id, org_id, role } = req.user;

  try {
    let result;

    if (role === 'admin') {
      result = await pool.query(
        `SELECT tasks.*, users.name as creator_name
         FROM tasks
         LEFT JOIN users ON tasks.created_by = users.id
         WHERE tasks.org_id = $1
         ORDER BY tasks.created_at DESC`,
        [org_id]
      );
    } else {
      // Member sees ONLY tasks they personally created
      result = await pool.query(
        `SELECT * FROM tasks
         WHERE org_id = $1
           AND created_by = $2
         ORDER BY created_at DESC`,
        [org_id, user_id]
      );
    }

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/tasks
const createTask = async (req, res) => {
  const { id: user_id, org_id } = req.user;
  const { title, description, assigned_to } = req.body;

  if (!title)
    return res.status(400).json({ error: 'Title is required' });

  const priority = assignPriority(title, description);

  try {
    const result = await pool.query(
      `INSERT INTO tasks (org_id, created_by, title, description, priority, assigned_to)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [org_id, user_id, title, description, priority, assigned_to || null]
    );
    const task = result.rows[0];

    await logAction({ org_id, task_id: task.id, user_id, action: 'created', changes: task });
    req.app.get('io').to(org_id).emit('task:created', task);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  const { id: user_id, org_id, role } = req.user;
  const { id: task_id } = req.params;
  const { title, description, status, assigned_to } = req.body;

  try {
    const existing = await pool.query(
      'SELECT * FROM tasks WHERE id = $1 AND org_id = $2',
      [task_id, org_id]
    );

    if (existing.rows.length === 0)
      return res.status(404).json({ error: 'Task not found' });

    const task = existing.rows[0];

    if (role !== 'admin' && task.created_by !== user_id)
      return res.status(403).json({ error: 'You can only update your own tasks' });

    const newPriority = assignPriority(
      title || task.title,
      description || task.description
    );

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3, priority = $4,
           assigned_to = $5, updated_at = NOW()
       WHERE id = $6 AND org_id = $7
       RETURNING *`,
      [
        title       || task.title,
        description || task.description,
        status      || task.status,
        newPriority,
        assigned_to || task.assigned_to,
        task_id,
        org_id
      ]
    );
    const updated = result.rows[0];

    await logAction({ org_id, task_id, user_id, action: 'updated', changes: updated });
    req.app.get('io').to(org_id).emit('task:updated', updated);

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  const { id: user_id, org_id, role } = req.user;
  const { id: task_id } = req.params;

  try {
    const existing = await pool.query(
      'SELECT * FROM tasks WHERE id = $1 AND org_id = $2',
      [task_id, org_id]
    );

    if (existing.rows.length === 0)
      return res.status(404).json({ error: 'Task not found' });

    const task = existing.rows[0];

    if (role !== 'admin' && task.created_by !== user_id)
      return res.status(403).json({ error: 'You can only delete your own tasks' });

    await pool.query('DELETE FROM tasks WHERE id = $1', [task_id]);

    await logAction({ org_id, task_id, user_id, action: 'deleted', changes: task });
    req.app.get('io').to(org_id).emit('task:deleted', { id: task_id });

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/tasks/focus
const getFocusTasks = async (req, res) => {
  const { id: user_id, org_id, role } = req.user;

  try {
    let result;

    if (role === 'admin') {
      result = await pool.query(
        `SELECT * FROM tasks
         WHERE org_id = $1
           AND priority = 'high'
           AND status != 'done'
         ORDER BY created_at DESC
         LIMIT 3`,
        [org_id]
      );
    } else {
      // Member sees only THEIR OWN high priority tasks
      result = await pool.query(
        `SELECT * FROM tasks
         WHERE org_id = $1
           AND created_by = $2
           AND priority = 'high'
           AND status != 'done'
         ORDER BY created_at DESC
         LIMIT 3`,
        [org_id, user_id]
      );
    }

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/tasks/audit
const getAuditLog = async (req, res) => {
  const { org_id } = req.user;

  try {
    const result = await pool.query(
      `SELECT audit_log.*, users.name as user_name
       FROM audit_log
       JOIN users ON audit_log.user_id = users.id
       WHERE audit_log.org_id = $1
       ORDER BY audit_log.created_at DESC`,
      [org_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, getFocusTasks, getAuditLog };