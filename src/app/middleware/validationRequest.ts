import { ZodSchema } from "zod";
import { NextFunction, Request, Response } from "express";

export const ValidateRequest = (schema: ZodSchema) => 
(req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json({
            message: "Validate error",
            errors: result.error.flatten()
        })
    }
    req.body = result.data;
    next();
}