import { z } from "zod";

export const createUserSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email(),
});

export const createTodoSchema = z.object({
  userId: z.string(),
  title: z.string().min(1, "Title cannot be empty"),
  description: z.string().optional(),
  remindAt: z.string().datetime().optional(),
});