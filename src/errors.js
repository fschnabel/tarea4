class AppError extends Error {
  constructor(message, code, cause) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    if (cause) {
      this.cause = cause;
    }
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, "ERR_INVALID_TASK_INPUT");
  }
}

class TaskNotFoundError extends AppError {
  constructor(id) {
    super(`No existe la tarea con identificador "${id}".`, "ERR_TASK_NOT_FOUND");
  }
}

class TaskStoreError extends AppError {
  constructor(message, cause) {
    super(message, "ERR_TASK_STORE_CORRUPT", cause);
  }
}

class TaskStorageError extends AppError {
  constructor(message, cause) {
    super(message, "ERR_TASK_STORE", cause);
  }
}

module.exports = {
  AppError,
  ValidationError,
  TaskNotFoundError,
  TaskStoreError,
  TaskStorageError,
};
