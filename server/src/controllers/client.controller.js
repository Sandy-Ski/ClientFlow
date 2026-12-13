
import {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} from '../services/client.service.js';

// GET /api/clients
export const getClients = async (req, res, next) => {
  try {
    const clients = await getAllClients(req.user);

    res.status(200).json({
      success: true,
      count: clients.length,
      data: clients,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/clients/:id
export const getClient = async (req, res, next) => {
  try {
    const client = await getClientById(
     req.params.id,
     req.user
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
      });
    }

    res.status(200).json({
      success: true,
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/clients
export const addClient = async (req, res, next) => {
  try {
    const { name, email, company } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof company !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !company.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and company are required',
      });
    }

    const client = await createClient(req.body, req.user);

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/clients/:id
export const editClient = async (req, res, next) => {
  try {
    const client = await updateClient(
        req.params.id,
        req.body,
        req.user
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Client updated successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/clients/:id
export const removeClient = async (req, res, next) => {
  try {
    const client = await deleteClient(
        req.params.id,
        req.user
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Client deleted successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};
