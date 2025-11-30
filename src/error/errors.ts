export class UserNotFoundError extends Error {
  constructor(userId: string) {
    super(`User with id ${userId} not found`);
    this.name = "UserNotFoundError";
  }
}

export class TodoNotFoundError extends Error {
  constructor(todoId: string) {
    super(`Todo with id ${todoId} not found`);
    this.name = "TodoNotFoundError";
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Conflict Error"
  }
}

export class ValidateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidateError";
  }
}

