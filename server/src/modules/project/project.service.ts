import db from "../../common/db/index.js"
import { CreateProjectDtoType, UpdateProjectDtoType, CreateTaskDtoType, UpdateTaskDtoType } from "./dto/project.dto.js"
import { projectTable, projectMember, taskTable, usersTable } from "../../common/db/schema.js"
import { eq, and } from "drizzle-orm"
import ApiError from "../../common/utils/api-error.js"
import { number } from "zod"
import { User } from "../auth/dto/auth.dto.js"

const getAllProjects = async () => {
    const projects = await db.select().from(projectTable)
    return projects
}

const getUserProjects = async ({ user, userId }: { user: User, userId: number }) => {
    if (user.role === "admin") {
        return await db.select().from(projectTable);
    }

    return await db
        .select({
            id: projectTable.id,
            name: projectTable.name,
        })
        .from(projectMember)
        .innerJoin(projectTable, eq(projectMember.project_id, projectTable.id))
        .where(eq(projectMember.user_id, user.id));
}

const createProject = async ({ name, created_by }: CreateProjectDtoType) => {
    const [existing] = await db.select().from(projectTable).where(eq(projectTable.name, name))
    if (existing) {
        throw new Error("Project already exists")
    }
    const [project] = await db.insert(projectTable).values({ name, created_by }).returning()
    return project
}

const deleteProject = async (projectId: number, userId: number) => {
    const [project] = await db.select().from(projectTable).where(eq(projectTable.id, projectId))

    if (!project) {
        throw ApiError.notFound("Project not found")
    }

    if (project.created_by !== userId) {
        throw ApiError.forbidden("Only project creator can delete project")
    }

    await db.delete(projectTable).where(eq(projectTable.id, projectId))
    return { message: "Project deleted successfully" }
}

const updateProject = async ({ projectId, name, userId }: { projectId: number, name: string, userId: number }) => {
    const [project] = await db.select().from(projectTable).where(eq(projectTable.id, projectId))

    if (!project) {
        throw ApiError.notFound("Project not found")
    }

    if (project.created_by !== userId) {
        throw ApiError.forbidden("Only project creator can update project")
    }

    const [existing] = await db.select().from(projectTable).where(eq(projectTable.name, name))
    if (existing && existing.id !== projectId) {
        throw ApiError.conflict("Project with this name already exists")
    }

    const [updatedProject] = await db.update(projectTable)
        .set({ name })
        .where(eq(projectTable.id, projectId))
        .returning()

    return updatedProject
}

const getProjectMembers = async () => {
    const members = await db
        .select({
            userId: usersTable.id,
            name: usersTable.name,
            email: usersTable.email,
            projectId: projectMember.project_id,
        })
        .from(projectMember)
        .innerJoin(usersTable, eq(projectMember.user_id, usersTable.id))
    return members
}

const assignMember = async ({ projectId, userId }: { projectId: number, userId: number }) => {
    const [project] = await db.select().from(projectTable).where(eq(projectTable.id, projectId))
    if (!project) {
        throw ApiError.notFound("Project not found")
    }

    const [existingMember] = await db.select().from(projectMember)
        .where(and(eq(projectMember.project_id, projectId), eq(projectMember.user_id, userId)))

    if (existingMember) {
        throw ApiError.conflict("User already assigned to project")
    }

    const [member] = await db.insert(projectMember).values({ project_id: projectId, user_id: userId }).returning()
    return member
}

const removeMember = async ({ projectId, userId }: { projectId: number, userId: number }) => {
    const [member] = await db.select().from(projectMember)
        .where(and(eq(projectMember.project_id, projectId), eq(projectMember.user_id, userId)))

    if (!member) {
        throw ApiError.notFound("Member not found in project")
    }

    await db.delete(projectMember)
        .where(and(eq(projectMember.project_id, projectId), eq(projectMember.user_id, userId)))

    return { message: "Member removed successfully" }
}

const getAllTasks = async () => {
    const tasks = await db.select().from(taskTable)
    return tasks
}

const getProjectTasks = async (projectId: number) => {
    const tasks = await db.select().from(taskTable).where(eq(taskTable.project_id, projectId))
    return tasks
}

const getUserTasks = async ({ user, userId }: { user: User, userId: number }) => {
    const tasks = await db.select().from(taskTable).where(eq(taskTable.assigned_to, userId))
    return tasks
}

const createTask = async ({ projectId, title, description, assignedTo }: CreateTaskDtoType) => {
    const [project] = await db.select().from(projectTable).where(eq(projectTable.id, projectId))
    if (!project) {
        throw ApiError.notFound("Project not found")
    }

    if ((assignedTo !== undefined) && (assignedTo !== null)) {
        const [member] = await db.select().from(projectMember)
            .where(and(eq(projectMember.project_id, projectId), eq(projectMember.user_id, assignedTo as number)))
        if (!member) {
            throw ApiError.notFound("Member not found in project")
        }
    }

    const taskValues: any = {
        project_id: projectId,
        title,
        description,
    }

    if (assignedTo !== undefined) {
        taskValues.assigned_to = assignedTo
    }

    const [task] = await db.insert(taskTable).values(taskValues).returning()

    return task
}

const updateTask = async ({ taskId, projectId, status, title, assignedTo, description }: UpdateTaskDtoType & { taskId: number }) => {
    const [task] = await db.select().from(taskTable).where(eq(taskTable.id, taskId))
    if (!task) {
        throw ApiError.notFound("Task not found")
    }

    if ((assignedTo !== undefined) && (assignedTo !== null)) {
        const [member] = await db.select().from(projectMember)
            .where(and(eq(projectMember.project_id, projectId), eq(projectMember.user_id, assignedTo as number)))
        if (!member) {
            throw ApiError.notFound("Member not found in project")
        }
    }

    const [updatedTask] = await db.update(taskTable)
        .set({
            title,
            project_id: projectId,
            description,
            status,
            assigned_to: assignedTo,
        })
        .where(eq(taskTable.id, taskId))
        .returning()

    return updatedTask
}

const updateTaskStatus = async (taskId: number, status: string) => {
    const [task] = await db.select().from(taskTable).where(eq(taskTable.id, taskId))
    if (!task) {
        throw ApiError.notFound("Task not found")
    }

    const [updatedTask] = await db.update(taskTable)
        .set({ status })
        .where(eq(taskTable.id, taskId))
        .returning()

    return updatedTask
}

const deleteTask = async (taskId: number) => {
    const [task] = await db.select().from(taskTable).where(eq(taskTable.id, taskId))
    if (!task) {
        throw ApiError.notFound("Task not found")
    }

    await db.delete(taskTable).where(eq(taskTable.id, taskId))
    return { message: "Task deleted successfully" }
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