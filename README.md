### demo
```
https://drive.google.com/file/d/1OlF3diQQRPRbNoRY4irY8bhwvntBshxi/view?usp=sharing
```
### client
```
https://eth-client.vercel.app/
```

### server
```
https://eth-server.vercel.app/
```

### individual
```
https://github.com/itsm16/eth-client
```

```
https://github.com/itsm16/eth-server
```


# Frontend

The frontend is built with React and focuses on a responsive, smooth user experience.

### Key Decisions
- TanStack Query (React Query)
    - Used for data fetching, caching, and syncing server state efficiently.
    - Helps manage async operations like fetching applications and AI responses with built-in loading and error states.
- Zustand
    - Used for lightweight global state management.
    -Specifically used for triggering UI states like loading indicators without overcomplicating the app.
- Component Design
    - Reusable and modular components for:
    - Kanban board columns
    - Application cards
    - Dialogs/forms

# Project Management API

This document describes the REST APIs and Role-Based Access Control (RBAC) for the Project Management System.

## Authentication & Authorization

All protected routes require:
- `checkToken`: Validates JWT token and attaches user to request
- Role-based access control using `checkRole` middleware

## User Roles

- **admin**: Full access to all operations
- **user**: Limited access to assigned projects and tasks

## API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /me` - Get current user info
- `GET /users` - Get all users (admin only)

### Project Routes (`/api/projects`)

#### Public Routes
- `GET /user/:userId` - Get projects for specific user

#### Admin Routes
- `GET /` - Get all projects
- `POST /` - Create new project
- `DELETE /:id` - Delete project
- `PUT /:id` - Update project

#### Member Management
- `GET /members` - Get all project members (authenticated users)
- `POST /:projectId/members` - Assign member to project
- `DELETE /:projectId/members/:userId` - Remove member from project

#### Task Management
- `GET /tasks` - Get all tasks (admin only)
- `GET /:projectId/tasks` - Get tasks for specific project
- `GET /user/:userId/tasks` - Get tasks for specific user
- `POST /:projectId/tasks` - Create new task
- `PUT /tasks/:taskId` - Update task
- `DELETE /tasks/:taskId` - Delete task

#### Task Status Updates
- `PATCH /:projectId/tasks/:taskId/status` - Update task status

## RBAC Implementation

### Middleware
- `checkToken`: Validates JWT token
- `checkRole(["admin"])`: Restricts to admin users only
- `checkProjectMember`: Ensures user is member of the project
- `checkTaskAssigned`: Ensures task is assigned to the user

### Access Control Matrix

| Operation | Admin | User |
|------------|--------|-------|
| View own projects | ✅ | ✅ |
| View all projects | ✅ | ❌ |
| Create projects | ✅ | ❌ |
| Delete projects | ✅ | ❌ |
| Assign members | ✅ | ❌ |
| Remove members | ✅ | ❌ |
| View project tasks | ✅ | ✅* |
| Create tasks | ✅ | ❌ |
| Update tasks | ✅ | ❌ |
| Delete tasks | ✅ | ❌ |
| Update task status | ✅ | ✅† |

*Users can only view tasks for projects they are members of
†Users can only update status of tasks assigned to them

## Security Features

- JWT-based authentication
- Role-based access control
- Project membership verification
- Task assignment verification
- Input validation with DTOs
