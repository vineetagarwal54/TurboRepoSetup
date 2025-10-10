import {z} from "zod";

export const CreateUserSchema = z.object({
    username: z.string().min(3).max(20),
    password: z.string().min(6).max(50),
    name: z.string()
})

export const SignInSchema = z.object({
    username: z.string().min(3).max(20),
    password: z.string().min(6).max(50),
})

export const RoomSchema = z.object({
    name: z.string()
})