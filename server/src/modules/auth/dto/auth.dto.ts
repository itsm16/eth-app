import z from "zod";
import BaseDto from "../../../common/dto/base.dto.js";

class RegisterDto extends BaseDto{
    static schema = z.object({
        name: z.string({error: "Name is required"}).trim(),
        email: z.email({error: "Email is required"}).trim(),
        password: z.string({error: "Password is required"}).min(6).trim(),
    })
}

class LoginDto extends BaseDto {
    static schema = z.object({
        email: z.email({error: "Email is required"}).trim(),
        password: z.string({error: "Password is required"}).min(6).trim()
    })
}

// types
type User = {
    id: number
    name: string
    email: string
    role: string
}

type RegisterDtoType = z.infer<typeof RegisterDto.schema>
type LoginDtoType = z.infer<typeof LoginDto.schema>

export {
    RegisterDto,
    LoginDto,
}

export type {
    User,
    RegisterDtoType,
    LoginDtoType
}