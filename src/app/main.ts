import { InMemoryUserRepository } from "../infra/InMemoryUserRepository";
import { InMemoryTodoRepository } from "../infra/InMemoryTodoRepository";
import { SimpleScheduler } from "../infra/SimpleScheduler";
import { TodoService } from "../core/TodoService";
import express, { NextFunction, Request, Response } from "express";
import { errorHandler } from "./middleware/errorHandler";
import { ValidateRequest } from "./middleware/validationRequest";
import { createTodoSchema, createUserSchema } from "./schemas/schemas";


async function bootstrap() {
  // Wire up dependencies
  const userRepo = new InMemoryUserRepository();
  const todoRepo = new InMemoryTodoRepository();
  const scheduler = new SimpleScheduler();
  const todoService = new TodoService(todoRepo, userRepo);

  console.log("Todo Reminder Service - Bootstrap Complete");
  console.log("Repositories and services initialized.");
  console.log("Note: HTTP server implementation left for candidate to add.");

  // Candidate should implement HTTP server here
  scheduler.scheduleRecurring('reminder-check', 60000, async () => {
    try {
      await todoService.processReminders()
    } catch (err) {
      console.error(err);
    }
  });
  // TODO: Implement HTTP server with the following routes:
  const app = express();
  app.use(express.json());
  // POST /users - Create a new user
  app.post("/users", ValidateRequest(createUserSchema), async (req: Request, res: Response, next: NextFunction) => {
    const body = req.body;
    try {
      const user = await todoService.createUser(body);
      res.status(201).json({
        message: "Berhasil membuat user",
        data: user
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  });
  // GET /users/:id - Get user by ID
  app.get("/users/:id", async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      const user = await todoService.getUser(id);
      res.status(200).json({
        message: "Berhasil mengambil user",
        data: user
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  })
  // POST /todos - Create a new todo
  app.post("/todos", ValidateRequest(createTodoSchema), async (req: Request, res: Response, next: NextFunction) => {
    const body = req.body;
    try {
      const todo = await todoService.createTodo(body);
      res.status(201).json({
        message: "Successfully created todo",
        data: todo
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  })
  // GET /todos/:id - Get todo by ID
  app.get("/todos/:id", async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      const todo = await todoService.getTodo(id);
      res.status(200).json({
        message: "Successfully",
        data: todo
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  })
  // PUT /todos/:id - Update a todo
  app.put("/todos/:id", async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const body = req.body;
    try {
      const todo = await todoService.updateTodo(id, body);
      res.status(201).json({
        message: "Successfully",
        data: todo
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  });
  // DELETE /todos/:id - Delete a todo
  app.delete("/todos/:id", async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      await todoService.deleteTodo(id);
      res.status(200).json({
        message: "Successfully"
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  });
  // GET /users/:userId/todos - Get all todos for a user
  app.get("/users/:userId/todos", async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params;
    const limit = req.query.limit as string | undefined;
    const offset = req.query.offset as string | undefined;
    try {
      const todos = await todoService.getTodosByUser(userId, limit, offset);
      res.status(200).json({
        message: "Successfully",
        data: todos
      })
    } catch (err) {
      next(err);
      console.error(err);
    }
  })
  // POST /todos/:id/share - Share a todo with another user
  app.post("/todos/:id/share", async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const body = req.body;
    try {
      const share = await todoService.shareTodo(id, body.userId);
      res.status(201).json({
        message: "Successfully",
        data: share
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  });
  // todos complete
  app.put("/todos/:id/complete", async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      const todo = await todoService.completeTodo(id);
      res.status(200).json({
        message: "Successfully",
        data: todo
      });
    } catch (err) {
      next(err);
      console.error(err);
    }
  });
  app.use(errorHandler);
  app.listen(3000, () => console.log("server berjalan di http://localhost:3000"));
}

bootstrap().catch(console.error);
