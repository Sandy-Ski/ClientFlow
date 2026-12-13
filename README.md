# ClientFlow

**A Full-Stack Client and Project Management Application**

ClientFlow is a web-based application designed to help manage clients, projects, tasks, and business activities through a centralized dashboard.

## Features

- **Authentication & Security**
  - User registration and login
  - Email verification
  - Forgot password and password reset
  - JWT-based authentication
  - Role-based access control

- **Client Management**
  - Manage client records
  - View and organize client information

- **Project Management**
  - Create and manage projects
  - Associate projects with clients

- **Task Management**
  - Create and manage tasks
  - Track task status and priority

- **Dashboard & Analytics**
  - Dashboard overview
  - Analytics and activity insights

- **Notifications**
  - Notification management
  - Notification interface

- **Additional Functionality**
  - Global search
  - User management
  - Settings

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- JavaScript

### Backend
- Node.js
- Express.js
- JavaScript
- JSON Web Tokens (JWT)

### Database
- MySQL

### Email Service
- Brevo SMTP

### Development Tools
- Git
- GitHub
- Postman

## Project Structure

```text
ClientFlow/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── services/
│
├── server/                 # Express backend
│   ├── database/
│   │   └── migrations/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       └── utils/
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MySQL
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Sandy-Ski/ClientFlow.git
cd ClientFlow
```

**2. Install frontend dependencies**

```bash
cd client
npm install
```

**3. Install backend dependencies**

```bash
cd ../server
npm install
```

**4. Configure environment variables**

Create your local environment files using the example configuration files, if provided.

Configure the required database, authentication, email, and frontend URL settings.

Never commit actual `.env` files or credentials to GitHub.

**5. Configure the database**

Create the MySQL database and configure the database credentials in the backend environment file.

Run the required database migrations before starting the application.

### Running the Application

Start the backend and frontend in separate terminals using their respective development scripts.

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## Security

- Environment variables are used for sensitive configuration.
- JWT is used for authentication.
- Role-based middleware protects restricted operations.
- Passwords and authentication credentials should never be committed to the repository.

## Repository

GitHub: https://github.com/Sandy-Ski/ClientFlow

---

**ClientFlow** — Manage clients, projects, and tasks in one place.


## Application Screenshots

### Dashboard
![ClientFlow Dashboard](screenshots/01-dashboard.png)

### Authentication
| Login | Register |
|---|---|
| ![Login](screenshots/02-login.png) | ![Register](screenshots/03-register.png) |

### Core Management
| Clients | Projects |
|---|---|
| ![Clients](screenshots/04-clients.png) | ![Projects](screenshots/05-projects.png) |

### Tasks
![Tasks](screenshots/06-tasks.png)

### Analytics
![Analytics](screenshots/07-analytics.png)

### User Management
![User Management](screenshots/09-user-management.png)

### Notifications
![Notifications](screenshots/10-notifications.png)

### Settings
![Settings](screenshots/08-settings.png)