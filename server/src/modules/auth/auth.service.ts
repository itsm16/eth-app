import { eq, ne } from "drizzle-orm"
import { Request } from 'express'
import { usersTable } from "../../common/db/schema.js"
import ApiError from "../../common/utils/api-error.js"
import { LoginDtoType, RegisterDtoType } from "./dto/auth.dto.js"
import db from "../../common/db/index.js"
import bcrypt from "bcrypt"

const register = async ({ name, email, password }: RegisterDtoType) => {
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email))

    if (existing.length !== 0) {
        throw ApiError.forbidden("User already exists")
    }

    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.SALT_ROUNDS as string))

    const [user] = await db.insert(usersTable).values({ name, email, password: hashedPassword }).returning()

    if (!user) {
        throw ApiError.internal("User not created")
    }

    const { password: _, ...rest } = user

    return rest
}

const login = async ({ email, password }: LoginDtoType) => {
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email))

    if (!existing) {
        throw ApiError.notFound("User not found")
    }

    const isMatch = await bcrypt.compare(password, existing?.password as string)

    if (!isMatch) {
        throw ApiError.unauthorized("Invalid password")
    }

    return { id: existing?.id, name: existing?.name, email: existing?.email, role: existing?.role }
}

const getMe = async (req: Request & { user?: { id: number, email: string, role: string } }) => {
    return req.user
}

const getUsers = async () => {
    const users = await db
        .select({
            id: usersTable.id,
            name: usersTable.name,
            email: usersTable.email,
            role: usersTable.role,
        })
        .from(usersTable)
        .where(ne(usersTable.role, "admin"))
    return users
}

export {
    register,
    login,
    getMe,
    getUsers
}