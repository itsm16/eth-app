import { Router } from 'express'
import * as authController from './auth.controller.js'
import validate from '../../common/middleware/validate.middleware.js'
import { RegisterDto } from './dto/auth.dto.js'
import { checkRole, checkToken } from './auth.middleware.js'

const authRoutes : Router = Router()

authRoutes.post("/register", validate(RegisterDto), authController.register)
authRoutes.post("/login", authController.login)
authRoutes.get("/me", checkToken, authController.getMe)
authRoutes.get("/users", checkToken, checkRole(["admin"]), authController.getUsers)
authRoutes.post("/logout", checkToken, authController.logout)

export default authRoutes