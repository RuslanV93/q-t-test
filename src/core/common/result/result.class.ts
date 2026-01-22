export enum ResultStatus {
  Success = 'Success',
  ValidationError = 'ValidationError',
  NotFound = 'NotFound',
  Unauthorized = 'Unauthorized',
  Forbidden = 'Forbidden',
  Conflict = 'Conflict',
}

export interface ResultError {
  message: string;
  field?: string;
}

/**
 * Класс для обработки результатов операций
 * Использует паттерн Result для явной обработки успеха/ошибок
 */
export class Result<T = void> {
  private constructor(
    private readonly data: T | null,
    private readonly errors: ResultError[],
    private readonly status: ResultStatus,
    private readonly statusCode: number,
  ) {}

  isSuccess(): boolean {
    return this.errors.length === 0;
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  getData(): T | null {
    return this.data;
  }

  getDataOrThrow(): NonNullable<T> {
    if (this.hasErrors() || this.data === null) {
      throw new Error('No data available');
    }
    return this.data as NonNullable<T>;
  }

  getErrors(): ResultError[] {
    return this.errors;
  }

  getStatus(): ResultStatus {
    return this.status;
  }

  getStatusCode(): number {
    return this.statusCode;
  }

  static ok<T>(data: T): Result<T> {
    return new Result(data, [], ResultStatus.Success, 200);
  }

  static created(): Result {
    return new Result(null, [], ResultStatus.Success, 201);
  }

  static noContent(): Result<void> {
    return new Result(null, [], ResultStatus.Success, 204);
  }

  static validationError<T = void>(
    message: string,
    field?: string,
  ): Result<T | null> {
    return new Result(
      null,
      [{ message, field }],
      ResultStatus.ValidationError,
      400,
    );
  }

  static validationErrors<T = void>(errors: ResultError[]): Result<T | null> {
    return new Result(null, errors, ResultStatus.ValidationError, 400);
  }

  static notFound<T = void | null>(
    message: string = 'Resource not found',
  ): Result<T | null> {
    return new Result(null, [{ message }], ResultStatus.NotFound, 404);
  }

  static unauthorized<T = void>(
    message: string = 'Unauthorized',
  ): Result<T | null> {
    return new Result(null, [{ message }], ResultStatus.Unauthorized, 401);
  }

  static forbidden<T = void>(
    message: string = 'Access forbidden',
  ): Result<T | null> {
    return new Result(null, [{ message }], ResultStatus.Forbidden, 403);
  }

  static conflict<T = void>(message: string = 'Conflict'): Result<T | null> {
    return new Result(null, [{ message }], ResultStatus.Conflict, 409);
  }
}
