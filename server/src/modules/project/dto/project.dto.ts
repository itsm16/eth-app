import z from "zod";
import BaseDto from "../../../common/dto/base.dto.js";

class CreateProjectDto extends BaseDto{
    static schema = z.object({
        name: z.string().trim(),
        created_by: z.number()
    })
}

class UpdateProjectDto extends BaseDto{
    static schema = z.object({
        name: z.string().trim()
    })
}

class AssignMemberDto extends BaseDto{
    static schema = z.object({
        userId: z.number()
    })
}

class CreateTaskDto extends BaseDto{
    static schema = z.object({
        projectId: z.number(),
        title: z.string().trim(),
        description: z.string().optional(),
        assignedTo: z.number().optional().nullable()
    })
}

class UpdateTaskDto extends BaseDto{
    static schema = z.object({
        projectId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        assignedTo: z.number().optional().nullable().default(null),
        status: z.string().optional().default("TODO")
    })
}

class UpdateTaskStatusDto extends BaseDto{
    static schema = z.object({
        status: z.string().trim()
    })
}

// types
type CreateProjectDtoType = z.infer<typeof CreateProjectDto.schema>
type UpdateProjectDtoType = z.infer<typeof UpdateProjectDto.schema>
type AssignMemberDtoType = z.infer<typeof AssignMemberDto.schema>
type CreateTaskDtoType = z.infer<typeof CreateTaskDto.schema>
type UpdateTaskDtoType = z.infer<typeof UpdateTaskDto.schema>
type UpdateTaskStatusDtoType = z.infer<typeof UpdateTaskStatusDto.schema>

export {
    CreateProjectDto,
    UpdateProjectDto,
    AssignMemberDto,
    CreateTaskDto,
    UpdateTaskDto,
    UpdateTaskStatusDto,
}

export type {
    CreateProjectDtoType,
    UpdateProjectDtoType,
    AssignMemberDtoType,
    CreateTaskDtoType,
    UpdateTaskDtoType,
    UpdateTaskStatusDtoType
}