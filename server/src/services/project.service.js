
import { pool } from '../config/database.js';
import { createNotification } from './notification.service.js';

// Build project ownership filtering through the related clients table
const getOwnershipCondition = (user) => {
  if (user.role === 'admin') {
    return {
      sql: '',
      values: [],
    };
  }

  return {
    sql: `
      AND EXISTS (
        SELECT 1
        FROM clients AS c
        WHERE c.id = projects.client_id
          AND c.user_id = ?
      )
    `,
    values: [user.id],
  };
};

// Check whether a client exists and is accessible to this user
const getAccessibleClient = async (clientId, user) => {
  let sql = 'SELECT id FROM clients WHERE id = ?';
  const values = [clientId];

  if (user.role !== 'admin') {
    sql += ' AND user_id = ?';
    values.push(user.id);
  }

  sql += ' LIMIT 1';

  const [rows] = await pool.execute(sql, values);

  return rows[0] || null;
};

// Find the user who owns a project's client
const getProjectOwnerId = async (clientId) => {
  const [rows] = await pool.execute(
    'SELECT user_id FROM clients WHERE id = ? LIMIT 1',
    [clientId]
  );

  return rows[0]?.user_id ?? null;
};

// Create a notification without interrupting the main project operation
const sendProjectNotification = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    console.error('Failed to create project notification:', error);
  }
};

// Shared project query fields
const projectFields = `
  projects.id,
  projects.client_id AS clientId,
  projects.name,
  projects.description,
  projects.status,
  DATE_FORMAT(projects.start_date, '%Y-%m-%d') AS startDate,
  DATE_FORMAT(projects.due_date, '%Y-%m-%d') AS dueDate,
  projects.budget,
  projects.created_at AS createdAt,
  projects.updated_at AS updatedAt
`;

// Get all accessible projects
export const getAllProjects = async (user) => {
  const ownership = getOwnershipCondition(user);

  const [rows] = await pool.execute(
    `SELECT ${projectFields}
     FROM projects
     WHERE 1 = 1 ${ownership.sql}
     ORDER BY projects.created_at DESC`,
    ownership.values
  );

  return rows.map((project) => ({
    ...project,
    budget: Number(project.budget),
  }));
};

// Get one accessible project by ID
export const getProjectById = async (id, user) => {
  const ownership = getOwnershipCondition(user);

  const [rows] = await pool.execute(
    `SELECT ${projectFields}
     FROM projects
     WHERE projects.id = ? ${ownership.sql}
     LIMIT 1`,
    [id, ...ownership.values]
  );

  if (!rows[0]) {
    return null;
  }

  return {
    ...rows[0],
    budget: Number(rows[0].budget),
  };
};

// Create a project
export const createProject = async (projectData, user) => {
  const client = await getAccessibleClient(
    projectData.clientId,
    user
  );

  if (!client) {
    return null;
  }

  const [result] = await pool.execute(
    `INSERT INTO projects
      (client_id, name, description, status, start_date, due_date, budget)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      projectData.clientId,
      projectData.name.trim(),
      projectData.description?.trim() || null,
      projectData.status || 'planning',
      projectData.startDate || null,
      projectData.dueDate || null,
      projectData.budget ?? 0,
    ]
  );

  const project = await getProjectById(result.insertId, user);

  const ownerId = await getProjectOwnerId(projectData.clientId);

  if (ownerId) {
    await sendProjectNotification({
      userId: ownerId,
      type: 'project_created',
      title: 'New project created',
      message: `The project "${project.name}" has been created.`,
      entityType: 'project',
      entityId: project.id,
    });
  }

  return project;
};

// Update an accessible project
export const updateProject = async (id, projectData, user) => {
  const existingProject = await getProjectById(id, user);

  if (!existingProject) {
    return null;
  }

  // If changing the client, verify the new client is accessible
  if (projectData.clientId !== undefined) {
    const client = await getAccessibleClient(
      projectData.clientId,
      user
    );

    if (!client) {
      return null;
    }
  }

  const fields = [];
  const values = [];

  const updates = {
    clientId: 'client_id',
    name: 'name',
    description: 'description',
    status: 'status',
    startDate: 'start_date',
    dueDate: 'due_date',
    budget: 'budget',
  };

  for (const [key, column] of Object.entries(updates)) {
    if (projectData[key] !== undefined) {
      fields.push(`${column} = ?`);

      let value = projectData[key];

      if (key === 'name') {
        value = value.trim();
      }

      if (key === 'description') {
        value = value.trim() || null;
      }

      if (key === 'startDate' || key === 'dueDate') {
        value = value || null;
      }

      if (key === 'budget') {
        value = Number(value);
      }

      if (key === 'clientId') {
        value = Number(value);
      }

      values.push(value);
    }
  }

  if (fields.length === 0) {
    return existingProject;
  }

  const ownership = getOwnershipCondition(user);

  await pool.execute(
    `UPDATE projects
     SET ${fields.join(', ')}
     WHERE projects.id = ? ${ownership.sql}`,
    [...values, id, ...ownership.values]
  );

  const updatedProject = await getProjectById(id, user);

  // Notify the project owner only when its status actually changes
  if (
    updatedProject &&
    existingProject.status !== updatedProject.status
  ) {
    const ownerId = await getProjectOwnerId(updatedProject.clientId);

    if (ownerId) {
      await sendProjectNotification({
        userId: ownerId,
        type: 'project_status_changed',
        title: 'Project status updated',
        message: `The status of "${updatedProject.name}" changed from "${existingProject.status}" to "${updatedProject.status}".`,
        entityType: 'project',
        entityId: updatedProject.id,
      });
    }
  }

  return updatedProject;
};

// Delete an accessible project
export const deleteProject = async (id, user) => {
  const project = await getProjectById(id, user);

  if (!project) {
    return null;
  }

  const ownership = getOwnershipCondition(user);

  await pool.execute(
    `DELETE FROM projects
     WHERE projects.id = ? ${ownership.sql}`,
    [id, ...ownership.values]
  );

  // Related tasks are automatically deleted by the database
  // because tasks.project_id has ON DELETE CASCADE.

  return project;
};
