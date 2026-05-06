import { Request, Response, NextFunction } from "express"
import ApiError from "../../common/utils/api-error.js"
import db from "../../common/db/index.js"
import { projectMember, taskTable } from "../../common/db/schema.js"
import { eq, and } from "drizzle-orm"
import { User } from "../auth/dto/auth.dto.js"

const checkProjectMember = async (req: Request & {user?: User}, res: Response, next: NextFunction) => {
  const projectId = Number(req.params.projectId)
  const userId = req.user?.id

  if (req.user?.role === "admin") return next()

  if (!userId) {
    throw ApiError.unauthorized("User not authenticated")
  }

  const [record] = await db
    .select()
    .from(projectMember)
    .where(
      and(
        eq(projectMember.project_id, projectId),
        eq(projectMember.user_id, userId)
      )
    )

  if (!record) {
    throw ApiError.forbidden("Not a project member")
  }

  next()
}

const checkTaskAssigned = async (req: Request & {user?: User}, res: Response, next: NextFunction) => {
  const taskId = Number(req.params.taskId)
  const userId = req.user?.id

  if (req.user?.role === "admin") return next()

  if (!userId) {
    throw ApiError.unauthorized("User not authenticated")
  }

  const [task] = await db
    .select()
    .from(taskTable)
    .where(eq(taskTable.id, taskId))

  if (!task) {
    throw ApiError.notFound("Task not found")
  }

  if (task.assigned_to !== userId) {
    throw ApiError.forbidden("Not assigned to this task")
  }

  next()
}

export {
    checkProjectMember,
    checkTaskAssigned
}