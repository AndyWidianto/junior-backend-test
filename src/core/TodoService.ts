import { Todo } from "../domain/Todo";
import { User } from "../domain/User";
import { TodoNotFoundError, UserNotFoundError, ValidateError } from "../error/errors";
import { ITodoRepository } from "./ITodoRepository";
import { IUserRepository } from "./IUserRepository";

export class TodoService {
  constructor(
    private todoRepo: ITodoRepository,
    private userRepo: IUserRepository
  ) { }

  async createTodo(data: any): Promise<Todo> {
    if (!data.title || data.title.trim().length === 0) {
      throw new ValidateError("Title cannot be empty or whitespace only");
    }
    const user = await this.userRepo.findById(data.userId);
    if (!user) {
      throw new UserNotFoundError(data.userId);
    }
    const todo = await this.todoRepo.create({
      userId: data.userId,
      title: data.title,
      description: data.description,
      status: "PENDING",
      remindAt: data.remindAt ? new Date(data.remindAt) : undefined,
      sharedWith: []
    });

    return todo;
  }

  async getTodo(id: string): Promise<Todo> {
    const todo = await this.todoRepo.findById(id);
    if (!todo) {
      throw new TodoNotFoundError(id);
    }
    return todo;
  }

  async updateTodo(id: string, data: any): Promise<Todo | null> {
    const todo = await this.todoRepo.findById(id);
    if (!todo) {
      throw new TodoNotFoundError(id);
    }
    const newTodo = await this.todoRepo.update(id, {
      title: data.title ? data.title : todo.title,
      description: data.description ? data.description : todo.description,
      status: todo.status,
      remindAt: data.remindAt ? new Date(data.remindAt) : undefined
    });
    return newTodo;
  }

  async deleteTodo(id: string): Promise<Boolean> {
    const todo = await this.todoRepo.findById(id);
    if (!todo) {
      throw new TodoNotFoundError(id);
    }
    return await this.todoRepo.delete(id);
  }

  async completeTodo(todoId: string): Promise<Todo> {
    const todo = await this.todoRepo.findById(todoId);

    if (!todo) {
      throw new TodoNotFoundError(todoId);
    }

    if (todo.status == "DONE") {
      return todo;
    }

    const updated = await this.todoRepo.update(todoId, {
      status: "DONE",
      updatedAt: new Date(),
    });

    if (!updated) {
      throw new TodoNotFoundError(todoId);
    }

    return updated;
  }

  async shareTodo(id: string, userId: string): Promise<Todo | null> {
    const todo = await this.todoRepo.findById(id);
    if (!todo) {
      throw new TodoNotFoundError(id);
    }
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new UserNotFoundError(userId);
    }
    const addShared = await this.todoRepo.shared(id, userId);
    return addShared || null;
  }

  async getTodosByUser(userId: string, limit?: string, offset?: string): Promise<Todo[]> {
    const todos = await this.todoRepo.findByUserId(userId);
    if (limit && offset) {
      const offsetParse = parseInt(offset);
      const limitParse = parseInt(limit); 
      return todos.slice(offsetParse, offsetParse + limitParse);
    }
    return todos;
  }

  async createUser(data: any): Promise<User> {
    
    const user = await this.userRepo.create({
      email: data.email,
      name: data.name
    });
    return user;
  }

  async getUser(id: string): Promise<User> {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new UserNotFoundError(id);
    }
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await this.userRepo.findAll();
  }

  async processReminders(): Promise<void> {
    const now = new Date();
    const dueTodos = await this.todoRepo.findDueReminders(now);

    for (const todo of dueTodos) {
      // This should only process PENDING todos, but doesn't check
      if (todo.status !== "PENDING") continue;
      if (!todo.remindAt) continue;
      if (todo.remindAt > now) continue;
      await this.todoRepo.update(todo.id, {
        status: "REMINDER_DUE",
        updatedAt: new Date(),
      });
    }
  }
}
