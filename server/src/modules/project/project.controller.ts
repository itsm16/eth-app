import { Request, Response } from "express";
import * as projectService from './project.service.js'
import ApiResponse from "../../common/utils/api-response.js";
import { User } from "../auth/dto/auth.dto.js";

const getAllProjects = async (req: Request & {user?: User}, res: Response) => {
    const projects = await projectService.getAllProjects()
    ApiResponse.ok(res, "projects fetched successfully", projects)
}

const getUserProjects = async (req: Request & {user?: User}, res: Response) => {
    const projects = await projectService.getUserProjects({user: req.user as User, userId: parseInt(req.params.userId as string)})
    ApiResponse.ok(res, "projects fetched successfully", projects)
}

const createProject = async (req: Request & {user?: User}, res: Response) => {
    const project = await projectService.createProject({name: req.body.name, created_by: req.user?.id as number})
    ApiResponse.ok(res, "project created successfully", project)
}

const deleteProject = async (req: Request & {user?: User}, res: Response) => {
    const projectId = parseInt(req.params.id as string)
    const result = await projectService.deleteProject(projectId, req.user?.id as number)
    ApiResponse.ok(res, "project deleted successfully", result)
}

const updateProject = async (req: Request & {user?: User}, res: Response) => {
    const project = await projectService.updateProject({
        projectId: parseInt(req.params.id as string),
        name: req.body.name,
        userId: req.user?.id as number
    })
    ApiResponse.ok(res, "project updated successfully", project)
}

const getProjectMembers = async (req: Request, res: Response) => {
    const members = await projectService.getProjectMembers()
    ApiResponse.ok(res, "members fetched successfully", members)
}

const assignMember = async (req: Request & {user?: User}, res: Response) => {
    const member = await projectService.assignMember({
        projectId: parseInt(req.params.projectId as string),
        userId: req.body.userId
    })
    ApiResponse.ok(res, "member assigned successfully", member)
}

const removeMember = async (req: Request & {user?: User}, res: Response) => {
    const result = await projectService.removeMember({
        projectId: parseInt(req.params.projectId as string),
        userId: parseInt(req.params.userId as string)
    })
    ApiResponse.ok(res, "member removed successfully", result)
}

const getAllTasks = async (req: Request, res: Response) => {
    const tasks = await projectService.getAllTasks()
    ApiResponse.ok(res, "tasks fetched successfully", tasks)
}

const getProjectTasks = async (req: Request, res: Response) => {
    const tasks = await projectService.getProjectTasks(Number(req.params.projectId))
    ApiResponse.ok(res, "tasks fetched successfully", tasks)
}

const getUserTasks = async (req: Request & {user?: User}, res: Response) => {
    const tasks = await projectService.getUserTasks({user: req.user as User, userId: Number(req.params.userId)})
    ApiResponse.ok(res, "tasks fetched successfully", tasks)
}

const createTask = async (req: Request, res: Response) => {
    const task = await projectService.createTask({projectId: Number(req.params.projectId), ...req.body})
    ApiResponse.ok(res, "task created successfully", task)
}

const updateTask = async (req: Request, res: Response) => {
    const task = await projectService.updateTask({taskId: Number(req.params.taskId), ...req.body})
    ApiResponse.ok(res, "task updated successfully", task)
}

const updateTaskStatus = async (req: Request, res: Response) => {
    const task = await projectService.updateTaskStatus(Number(req.params.taskId), req.body.status)
    ApiResponse.ok(res, "task status updated successfully", task)
}

const deleteTask = async (req: Request, res: Response) => {
    const taskId = parseInt(req.params.taskId as string)
    if (isNaN(taskId)) {
        throw new Error("Invalid task ID")
    }
    
    const result = await projectService.deleteTask(taskId)
    ApiResponse.ok(res, "task deleted successfully", result)
}

export {
    getAllProjects,
    getUserProjects,
    getAllTasks,
    getProjectTasks,
    getUserTasks,
    createProject,
    deleteProject,
    updateProject,
    getProjectMembers,
    assignMember,
    removeMember,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask
}