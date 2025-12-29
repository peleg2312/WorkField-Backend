import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
    private logger = new Logger('HTTP');

    use(request: Request, response: Response, next: NextFunction): void {
        const { ip, method, originalUrl } = request;
        const userAgent = request.get('user-agent') || '';
        const startTime = Date.now();

        response.on('finish', () => {
            const { statusCode } = response;
            const contentLength = response.get('content-length');
            const duration = Date.now() - startTime;

            const message = `${method} ${originalUrl} ${statusCode}`;

            if (statusCode >= 500) {
                // High level errors handled by Exception Filter primarily
                return;
            }

            if (statusCode >= 400) {
                // Errors/Warns handled by Exception Filter primarily
                return;
            }

            return this.logger.log(message);
        });

        next();
    }
}
