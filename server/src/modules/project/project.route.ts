import {Router} from 'express'
import * as projectController from './project.controller.js'
import { checkRole, checkToken } from '../auth/auth.middleware.js'
import { checkTaskAssigned, checkProjectMember } from './project.middleware.js'
import validate from '../../common/middleware/validate.middleware.js'
import { UpdateProjectDto, AssignMemberDto, CreateTaskDto, UpdateTaskDto, UpdateTaskStatusDto } from './dto/project.dto.js'

const projectRoutes: Router = Router()

// Project routes
projectRoutes.get("/", checkToken, checkRole(["admin"]), projectController.getAllProjects)
projectRoutes.get("/user/:userId", checkToken, projectController.getUserProjects)
projectRoutes.post("/", checkToken, checkRole(["admin"]), projectController.createProject)
projectRoutes.delete("/:id", checkToken, checkRole(["admin"]), projectController.deleteProject)
projectRoutes.put("/:id", checkToken, checkRole(["admin"]), validate(UpdateProjectDto), projectController.updateProject)

// Member management routes
projectRoutes.get("/members", checkToken, checkProjectMember, projectController.getProjectMembers)
projectRoutes.post("/:projectId/members", checkToken, checkRole(["admin"]), validate(AssignMemberDto), projectController.assignMember)
projectRoutes.delete("/:projectId/members/:userId", checkToken, checkRole(["admin"]), projectController.removeMember)
// Task management routes
projectRoutes.get("/tasks", checkToken, checkRole(["admin"]), projectController.getAllTasks)
projectRoutes.get("/:projectId/tasks", checkToken, checkProjectMember, projectController.getProjectTasks)
projectRoutes.get("/user/:userId/tasks", checkToken, projectController.getUserTasks)
projectRoutes.post("/:projectId/tasks", checkToken, checkRole(["admin"]), validate(CreateTaskDto), projectController.createTask)
projectRoutes.put("/tasks/:taskId", checkToken, checkRole(["admin"]), validate(UpdateTaskDto), projectController.updateTask)
projectRoutes.delete("/tasks/:taskId", checkToken, checkRole(["admin"]), projectController.deleteTask)

// Member task status update route
projectRoutes.patch("/:projectId/tasks/:taskId/status", checkToken, checkTaskAssigned, checkProjectMember, validate(UpdateTaskStatusDto), projectController.updateTaskStatus)
export default projectRoutes
