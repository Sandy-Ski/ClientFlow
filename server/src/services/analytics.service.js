
import { pool } from '../config/database.js';

export const getDashboardAnalytics = async (user) => {
  const isAdmin = user.role === 'admin';

  const ownershipFilter = isAdmin
    ? ''
    : 'WHERE c.user_id = ?';

  const queryParams = isAdmin ? [] : [user.id];

  const [
    clientResult,
  projectResult,
  taskResult,
  financialResult,
  projectResultStatus,
  taskResultStatus,
  ] = await Promise.all([
    // Client statistics
    pool.execute(
      `SELECT
        COUNT(*) AS totalClients,
        SUM(CASE WHEN c.status = 'active' THEN 1 ELSE 0 END) AS activeClients,
        SUM(CASE WHEN c.status = 'inactive' THEN 1 ELSE 0 END) AS inactiveClients
       FROM clients c
       ${ownershipFilter}`,
      queryParams
    ),

    // Project statistics
    pool.execute(
      `SELECT
        COUNT(*) AS totalProjects,
        SUM(CASE WHEN p.status = 'planning' THEN 1 ELSE 0 END) AS planningProjects,
        SUM(CASE WHEN p.status = 'in_progress' THEN 1 ELSE 0 END) AS inProgressProjects,
        SUM(CASE WHEN p.status = 'completed' THEN 1 ELSE 0 END) AS completedProjects,
        SUM(
          CASE
            WHEN p.due_date < CURDATE()
              AND p.status != 'completed'
            THEN 1 ELSE 0
          END
        ) AS overdueProjects
       FROM projects p
       INNER JOIN clients c ON c.id = p.client_id
       ${ownershipFilter}`,
      queryParams
    ),

    // Task statistics
    pool.execute(
      `SELECT
        COUNT(*) AS totalTasks,
        SUM(CASE WHEN t.status = 'todo' THEN 1 ELSE 0 END) AS todoTasks,
        SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) AS inProgressTasks,
        SUM(CASE WHEN t.status = 'review' THEN 1 ELSE 0 END) AS reviewTasks,
        SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completedTasks,
        SUM(
          CASE
            WHEN t.due_date < CURDATE()
              AND t.status != 'completed'
            THEN 1 ELSE 0
          END
        ) AS overdueTasks
       FROM tasks t
       INNER JOIN projects p ON p.id = t.project_id
       INNER JOIN clients c ON c.id = p.client_id
       ${ownershipFilter}`,
      queryParams
    ),

    // Financial statistics
    pool.execute(
      `SELECT
        COALESCE(SUM(p.budget), 0) AS totalBudget,
        COALESCE(AVG(p.budget), 0) AS averageProjectBudget
       FROM projects p
       INNER JOIN clients c ON c.id = p.client_id
       ${ownershipFilter}`,
      queryParams
    ),

    // Project status distribution
    pool.execute(
      `SELECT
        p.status,
        COUNT(*) AS count
       FROM projects p
       INNER JOIN clients c ON c.id = p.client_id
       ${ownershipFilter}
       GROUP BY p.status`,
      queryParams
    ),

    // Task status distribution
    pool.execute(
      `SELECT
        t.status,
        COUNT(*) AS count
       FROM tasks t
       INNER JOIN projects p ON p.id = t.project_id
       INNER JOIN clients c ON c.id = p.client_id
       ${ownershipFilter}
       GROUP BY t.status`,
      queryParams
    ),
  ]);

  const clientStats = clientResult[0][0];
const projectStats = projectResult[0][0];
const taskStats = taskResult[0][0];
const financialStats = financialResult[0][0];

const projectStatus = projectResultStatus[0];
const taskStatus = taskResultStatus[0];

  

  const toNumber = (value) => Number(value || 0);

  return {
    clients: {
      total: toNumber(clientStats.totalClients),
      active: toNumber(clientStats.activeClients),
      inactive: toNumber(clientStats.inactiveClients),
    },

    projects: {
      total: toNumber(projectStats.totalProjects),
      planning: toNumber(projectStats.planningProjects),
      inProgress: toNumber(projectStats.inProgressProjects),
      completed: toNumber(projectStats.completedProjects),
      overdue: toNumber(projectStats.overdueProjects),
      distribution: projectStatus.map((item) => ({
        status: item.status,
        count: toNumber(item.count),
      })),
    },

    tasks: {
      total: toNumber(taskStats.totalTasks),
      todo: toNumber(taskStats.todoTasks),
      inProgress: toNumber(taskStats.inProgressTasks),
      review: toNumber(taskStats.reviewTasks),
      completed: toNumber(taskStats.completedTasks),
      overdue: toNumber(taskStats.overdueTasks),
      distribution: taskStatus.map((item) => ({
        status: item.status,
        count: toNumber(item.count),
      })),
    },

    finances: {
      totalBudget: toNumber(financialStats.totalBudget),
      averageProjectBudget: toNumber(
        financialStats.averageProjectBudget
      ),
    },
  };
};
