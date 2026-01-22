import {
  BadRequestException,
  CallHandler,
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  Injectable,
  NestInterceptor,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';
import { Result } from '../common/result/result.class';
import { Response } from 'express';

@Injectable()
export class ResultInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response: Response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((result: Result) => {
        if (result instanceof Result) {
          if (result.hasErrors()) {
            const errors = result.getErrors();
            const errorResponse = { errorsMessages: errors };
            const status = result.getStatusCode();

            switch (status) {
              case 400:
                throw new BadRequestException(errorResponse);
              case 401:
                throw new UnauthorizedException(errorResponse);
              case 403:
                throw new ForbiddenException(errorResponse);
              case 404:
                throw new NotFoundException(errorResponse);
              case 409:
                throw new ConflictException(errorResponse);
              default:
                throw new HttpException(errorResponse, status);
            }
          }

          response.status(result.getStatusCode());
          return result.getData();
        }
        return result;
      }),
    );
  }
}
