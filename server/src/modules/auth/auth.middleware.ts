import { Request, Response, NextFunction } from "express"
import jwt from 'jsonwebtoken'
import ApiError from "../../common/utils/api-error.js"
import type {User} from "./dto/auth.dto.js"
import db from "../../common/db/index.js"
import { usersTable } from "../../common/db/schema.js"
import { eq } from "drizzle-orm"

const verifyToken = async (token: string) => jwt.verify(token, process.env.SECRET as string) as User

const checkToken = async (req: Request & {user?: User}, res: Response, next: NextFunction) => {
    const token = req.cookies.token

    if(!token){
        throw ApiError.notFound("token is required")
    }

    const verify : User = await verifyToken(token)

    if(!verify){
        throw ApiError.conflict("Unauthorized")
    }

    const [existing] = await db.select().from(usersTable).where(eq(usersTable?.id, verify?.id))

    if(!existing){
        throw ApiError.unauthorized("user does not exist")
    }

    const {password: _, ...user} = existing!
    req.user = user
    
    next()

}

const checkRole = (roles : string[]) => {
    return async (req: Request & {user?: User}, res: Response, next: NextFunction) => {
        const user = req.user
        if(!user) {
            throw ApiError.unauthorized("User not found")
        }

        if(!roles.includes(user?.role)) {
            throw ApiError.forbidden("User role not allowed")
        }

        next()
    }
}

export {
    checkToken,
    checkRole
}