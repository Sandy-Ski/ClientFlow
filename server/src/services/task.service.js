
import { pool } from '../config/database.js';
import { createNotification } from './notification.service.js';

// Restrict members to tasks belonging to their own clients' projects
const getOwnershipCondition = (user) => {
  if (user.role === 'admin') {
    return {
      sql: '',
      values: [],
    };
  }

  return {
    sql: ' AND c.user_id = ?',
    values: [user.id],
  };
};

// Check whether a project is accessible to this user
const getAccessibleProject = async (projectId, user) => {
  let sql = `
    SELECT p.id
    FROM projects AS p
    INNER JOIN clients AS c ON c.id = p.client_id
    WHERE p.id = ?
  `;

  const values = [projectId];

  if (user.role !== 'admin') {
    sql += ' AND c.user_id = ?';
    values.push(user.id);
  }

  sql += ' LIMIT 1';

  const [rows] = await pool.execute(sql, values);

  return rows[0] || null;
};

// Find the user who owns a project's client
const getTaskOwnerId = async (projectId) => {
  const [rows] = await pool.execute(
    `SELECT c.user_id
     FROM projects AS p
     INNER JOIN clients AS c ON c.id = p.client_id
     WHERE p.id = ?
     LIMIT 1`,
    [projectId]
  );

  return rows[0]?.user_id ?? null;
};

// Create notifications without interrupting task operations
const sendTaskNotification = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    console.error('Failed to create task notification:', error);
  }
};

// Shared task query fields
const taskFields = `
  t.id,
  t.project_id AS projectId,
  t.title,
  t.description,
  t.status,
  t.priority,
  DATE_FORMAT(t.due_date, '%Y-%m-%d') AS dueDate,
  t.created_at AS createdAt,
  t.updated_at AS updatedAt
`;

// Get all accessible tasks
export const getAllTasks = async (user) => {
  const ownership = getOwnershipCondition(user);

  const [rows] = await pool.execute(
    `SELECT ${taskFields}
     FROM tasks AS t
     INNER JOIN projects AS p ON p.id = t.project_id
     INNER JOIN clients AS c ON c.id = p.client_id
     WHERE 1 = 1 ${ownership.sql}
     ORDER BY t.created_at DESC`,
    ownership.values
  );

  return rows;
};

// Get one accessible task
export const getTaskById = async (id, user) => {
  const ownership = getOwnershipCondition(user);

  const [rows] = await pool.execute(
    `SELECT ${taskFields}
     FROM tasks AS t
     INNER JOIN projects AS p ON p.id = t.project_id
     INNER JOIN clients AS c ON c.id = p.client_id
     WHERE t.id = ? ${ownership.sql}
     LIMIT 1`,
    [id, ...ownership.values]
  );

  return rows[0] || null;
};

// Get tasks belonging to an accessible project
export const getTasksByProject = async (projectId, user) => {
  const project = await getAccessibleProject(projectId, user);

  if (!project) {
    return null;
  }

  const [rows] = await pool.execute(
    `SELECT ${taskFields}
     FROM tasks AS t
     INNER JOIN projects AS p ON p.id = t.project_id
     INNER JOIN clients AS c ON c.id = p.client_id
     WHERE t.project_id = ?
     ORDER BY t.created_at DESC`,
    [projectId]
  );

  return rows;
};

// Create a task
export const createTask = async (taskData, user) => {
  const project = await getAccessibleProject(
    taskData.projectId,
    user
  );

  if (!project) {
    return null;
  }

  const [result] = await pool.execute(
    `INSERT INTO tasks
      (project_id, title, description, status, priority, due_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      taskData.projectId,
      taskData.title.trim(),
      taskData.description?.trim() || null,
      taskData.status || 'todo',
      taskData.priority || 'medium',
      taskData.dueDate || null,
    ]
  );

  const task = await getTaskById(result.insertId, user);
  const ownerId = await getTaskOwnerId(taskData.projectId);

  if (ownerId) {
    await sendTaskNotification({
      userId: ownerId,
      type: 'task_created',
      title: 'New task created',
      message: `The task "${task.title}" has been created.`,
      entityType: 'task',
      entityId: task.id,
    });
  }

  return task;
};

// Update a task
export const updateTask = async (id, taskData, user) => {
  const existingTask = await getTaskById(id, user);

  if (!existingTask) {
    return null;
  }

  // Verify access if the task is being moved to another project
  if (taskData.projectId !== undefined) {
    const project = await getAccessibleProject(
      taskData.projectId,
      user
    );

    if (!project) {
      return null;
    }
  }

  const updates = {
    projectId: 'project_id',
    title: 'title',
    description: 'description',
    status: 'status',
    priority: 'priority',
    dueDate: 'due_date',
  };

  const fields = [];
  const values = [];

  for (const [key, column] of Object.entries(updates)) {
    if (taskData[key] !== undefined) {
      fields.push(`${column} = ?`);

      let value = taskData[key];

      if (key === 'title') {
        value = value.trim();
      }

      if (key === 'description') {
        value = value.trim() || null;
      }

      if (key === 'dueDate') {
        value = value || null;
      }

      if (key === 'projectId') {
        value = Number(value);
      }

      values.push(value);
    }
  }

  if (fields.length === 0) {
    return existingTask;
  }

  const ownership = getOwnershipCondition(user);

  await pool.execute(
    `UPDATE tasks AS t
     INNER JOIN projects AS p ON p.id = t.project_id
     INNER JOIN clients AS c ON c.id = p.client_id
     SET ${fields.map((field) => `t.${field}`).join(', ')}
     WHERE t.id = ? ${ownership.sql}`,
    [...values, id, ...ownership.values]
  );

  const updatedTask = await getTaskById(id, user);

  if (!updatedTask) {
    return null;
  }

  const changes = [];

  if (existingTask.status !== updatedTask.status) {
    changes.push({
      type: 'task_status_changed',
      title: 'Task status updated',
      message: `The status of "${updatedTask.title}" changed from "${existingTask.status}" to "${updatedTask.status}".`,
    });
  }

  if (existingTask.priority !== updatedTask.priority) {
    changes.push({
      type: 'task_priority_changed',
      title: 'Task priority updated',
      message: `The priority of "${updatedTask.title}" changed from "${existingTask.priority}" to "${updatedTask.priority}".`,
    });
  }

  if (changes.length > 0) {
    const ownerId = await getTaskOwnerId(updatedTask.projectId);

    if (ownerId) {
      for (const change of changes) {
        await sendTaskNotification({
          userId: ownerId,
          ...change,
          entityType: 'task',
          entityId: updatedTask.id,
        });
      }
    }
  }

  return updatedTask;
};

// Delete a task
export const deleteTask = async (id, user) => {
  const task = await getTaskById(id, user);

  if (!task) {
    return null;
  }

  const ownership = getOwnershipCondition(user);

  await pool.execute(
    `DELETE t
     FROM tasks AS t
     INNER JOIN projects AS p ON p.id = t.project_id
     INNER JOIN clients AS c ON c.id = p.client_id
     WHERE t.id = ? ${ownership.sql}`,
    [id, ...ownership.values]
  );

  return task;
};
