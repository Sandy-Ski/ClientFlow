
import { pool } from '../config/database.js';

export const globalSearch = async (query, user) => {
  const searchTerm = `%${query}%`;

  // Admins can search all records.
  // Members can search only records they own.
  const isAdmin = user.role === 'admin';

  const clientParams = isAdmin
    ? [searchTerm, searchTerm, searchTerm, searchTerm]
    : [user.id, searchTerm, searchTerm, searchTerm, searchTerm];

  const projectParams = isAdmin
    ? [searchTerm, searchTerm, searchTerm]
    : [user.id, searchTerm, searchTerm, searchTerm];

  const taskParams = isAdmin
    ? [searchTerm, searchTerm, searchTerm, searchTerm]
    : [user.id, searchTerm, searchTerm, searchTerm, searchTerm];

  const clientQuery = `
    SELECT
      c.id,
      c.name,
      c.email,
      c.company,
      c.status
    FROM clients c
    ${isAdmin ? '' : 'WHERE c.user_id = ? AND'}
    ${isAdmin ? 'WHERE' : ''}
      (
        c.name LIKE ?
        OR c.email LIKE ?
        OR c.company LIKE ?
        OR c.phone LIKE ?
      )
    ORDER BY c.updated_at DESC
    LIMIT 5
  `;

  const projectQuery = `
    SELECT
      p.id,
      p.name,
      p.description,
      p.status,
      p.client_id AS clientId,
      c.name AS clientName
    FROM projects p
    INNER JOIN clients c ON c.id = p.client_id
    ${isAdmin ? '' : 'WHERE c.user_id = ? AND'}
    ${isAdmin ? 'WHERE' : ''}
      (
        p.name LIKE ?
        OR p.description LIKE ?
        OR c.name LIKE ?
      )
    ORDER BY p.updated_at DESC
    LIMIT 5
  `;

  const taskQuery = `
    SELECT
      t.id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.project_id AS projectId,
      p.name AS projectName
    FROM tasks t
    INNER JOIN projects p ON p.id = t.project_id
    INNER JOIN clients c ON c.id = p.client_id
    ${isAdmin ? '' : 'WHERE c.user_id = ? AND'}
    ${isAdmin ? 'WHERE' : ''}
      (
        t.title LIKE ?
        OR t.description LIKE ?
        OR p.name LIKE ?
        OR c.name LIKE ?
      )
    ORDER BY t.updated_at DESC
    LIMIT 5
  `;

  const [clients, projects, tasks] = await Promise.all([
    pool.execute(clientQuery, clientParams),
    pool.execute(projectQuery, projectParams),
    pool.execute(taskQuery, taskParams),
  ]);

  return {
    clients: clients[0],
    projects: projects[0],
    tasks: tasks[0],
  };
};
