import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggingService } from './logging.service';
import { randomUUID } from 'crypto';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    constructor(private readonly loggingService: LoggingService) { }

    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const correlationId = randomUUID();

        let status =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        const exceptionResponse =
            exception instanceof HttpException
                ? exception.getResponse()
                : { message: 'Internal server error' };

        const errorResponse = typeof exceptionResponse === 'string'
            ? { message: exceptionResponse }
            : (exceptionResponse as object);

        const message = (errorResponse as any).message || 'Unexpected error occurred';
        const errors = (errorResponse as any).errors || undefined;

        // Prepare context for logging
        const user = (request as any).user;
        const context = {
            method: request.method,
            url: request.url,
            body: request.body,
            query: request.query,
            params: request.params,
            user: user ? user.id : 'anonymous',
            ip: request.ip,
            correlationId,
            errors, // Log validation errors
        };

        // Log the full error details for developers
        this.loggingService.logError(
            `Request Failed: ${request.method} ${request.url}`,
            exception,
            context.user,
            context
        );

        // Customize user-facing message based on status
        let userMessage = message;

        if (status === HttpStatus.TOO_MANY_REQUESTS) {
            userMessage = 'Rate limit exceeded';
        }

        // Postgres/Supabase Error Code Mapping
        const code = (exception as any).code;
        if (code) {
            switch (code) {
                case '23505': // Unique violation
                    status = HttpStatus.CONFLICT;
                    userMessage = 'A record with this identifier already exists.';
                    break;
                case '23503': // Foreign key violation
                    status = HttpStatus.BAD_REQUEST;
                    userMessage = 'Operation failed because it references a missing record.';
                    break;
                case '23502': // Not null violation
                    status = HttpStatus.BAD_REQUEST;
                    userMessage = 'Missing required input data.';
                    break;
            }
        }

        if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
            // If we haven't mapped it to a friendly message yet
            if (userMessage === message || userMessage === 'Internal server error') {
                // Check if user is admin to show details (Placeholder logic)
                // const isAdmin = user?.role === 'admin';
                // if (isAdmin) { userMessage = message; } else {
                userMessage = 'An unexpected error occurred. Please support with the Correlation ID.';
                // }
            }
        }

        // Determine if operation is retryable (naive heuristic)
        const retryable = status === HttpStatus.REQUEST_TIMEOUT || status === HttpStatus.SERVICE_UNAVAILABLE || status === HttpStatus.GATEWAY_TIMEOUT;

        response.status(status).json({
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            message: userMessage,
            correlationId,
            retryable,
            // Include original error code if available (e.g. Supabase/Postgres codes)
            errorCode: (exception as any).code || 'UNKNOWN',
            errors,
        });
    }
}

