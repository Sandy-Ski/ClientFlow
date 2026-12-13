
import { pool } from '../config/database.js';

// Build ownership filtering based on the user's role
const getOwnershipCondition = (user) => {
  if (user.role === 'admin') {
    return {
      sql: '',
      values: [],
    };
  }

  return {
    sql: ' AND user_id = ?',
    values: [user.id],
  };
};

// Get all clients
export const getAllClients = async (user) => {
  const ownership = getOwnershipCondition(user);

  const [rows] = await pool.execute(
    `SELECT
       id,
       user_id AS userId,
       name,
       email,
       company,
       COALESCE(phone, '') AS phone,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM clients
     WHERE 1 = 1 ${ownership.sql}
     ORDER BY created_at DESC`,
    ownership.values
  );

  return rows;
};

// Get one client by ID
export const getClientById = async (id, user) => {
  const ownership = getOwnershipCondition(user);

  const [rows] = await pool.execute(
    `SELECT
       id,
       user_id AS userId,
       name,
       email,
       company,
       COALESCE(phone, '') AS phone,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM clients
     WHERE id = ? ${ownership.sql}
     LIMIT 1`,
    [id, ...ownership.values]
  );

  return rows[0] || null;
};

// Create a new client
export const createClient = async (clientData, user) => {
  const [result] = await pool.execute(
    `INSERT INTO clients
      (user_id, name, email, company, phone, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      clientData.name.trim(),
      clientData.email.trim().toLowerCase(),
      clientData.company.trim(),
      clientData.phone || null,
      clientData.status || 'active',
    ]
  );

  return getClientById(result.insertId, user);
};

// Update an existing client
export const updateClient = async (id, clientData, user) => {
  const existingClient = await getClientById(id, user);

  if (!existingClient) {
    return null;
  }

  const ownership = getOwnershipCondition(user);

  await pool.execute(
    `UPDATE clients
     SET
       name = COALESCE(?, name),
       email = COALESCE(?, email),
       company = COALESCE(?, company),
       phone = COALESCE(?, phone),
       status = COALESCE(?, status)
     WHERE id = ? ${ownership.sql}`,
    [
      clientData.name?.trim() ?? null,
      clientData.email?.trim().toLowerCase() ?? null,
      clientData.company?.trim() ?? null,
      clientData.phone ?? null,
      clientData.status ?? null,
      id,
      ...ownership.values,
    ]
  );

  return getClientById(id, user);
};

// Delete a client
export const deleteClient = async (id, user) => {
  const client = await getClientById(id, user);

  if (!client) {
    return null;
  }

  const ownership = getOwnershipCondition(user);

  await pool.execute(
    `DELETE FROM clients
     WHERE id = ? ${ownership.sql}`,
    [id, ...ownership.values]
  );

  // MySQL automatically deletes associated projects and tasks
  // through ON DELETE CASCADE foreign keys.

  return client;
};
