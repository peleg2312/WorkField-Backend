import { Injectable, LoggerService } from '@nestjs/common';
import * as winston from 'winston';
import 'winston-daily-rotate-file';

@Injectable()
export class LoggingService implements LoggerService {
    private winstonLogger: winston.Logger;

    constructor() {
        // Configure Winston
        const logFormat = winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.printf((info) => {
                const { timestamp, level, message, ...meta } = info;
                return `${timestamp} [${level.toUpperCase()}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''
                    }`;
            })
        );

        this.winstonLogger = winston.createLogger({
            level: 'info',
            format: logFormat,
            transports: [
                // Console output
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.colorize(),
                        logFormat
                    ),
                }),
                // Daily rotating file for all logs
                new winston.transports.DailyRotateFile({
                    filename: 'logs/application-%DATE%.log',
                    datePattern: 'YYYY-MM-DD',
                    zippedArchive: true,
                    maxSize: '20m',
                    maxFiles: '14d',
                }),
                // Separate file for errors
                new winston.transports.DailyRotateFile({
                    filename: 'logs/error-%DATE%.log',
                    datePattern: 'YYYY-MM-DD',
                    level: 'error',
                    zippedArchive: true,
                    maxSize: '20m',
                    maxFiles: '30d',
                }),
            ],
        });
    }

    // Implementation of NestJS LoggerService methods
    log(message: any, ...optionalParams: any[]) {
        this.winstonLogger.info(message, ...optionalParams);
    }

    error(message: any, stack?: string, context?: string) {
        this.winstonLogger.error(message, { stack, context });
    }

    warn(message: any, ...optionalParams: any[]) {
        this.winstonLogger.warn(message, ...optionalParams);
    }

    debug(message: any, ...optionalParams: any[]) {
        this.winstonLogger.debug(message, ...optionalParams);
    }

    verbose(message: any, ...optionalParams: any[]) {
        this.winstonLogger.verbose(message, ...optionalParams);
    }

    // Custom helper methods for specific app actions
    async logAction(userId: number | string, action: string, metadata?: any): Promise<void> {
        this.winstonLogger.info(`ACTION: ${action}`, { userId, metadata });
    }

    async logError(action: string, error: any, userId?: number | string, metadata?: any): Promise<void> {
        this.winstonLogger.error(`ERROR: ${action}`, {
            userId,
            errorMessage: error.message || error,
            stack: error.stack,
            metadata,
        });
    }

    // These methods are deprecated for file logging but kept for compatibility with existing code
    async findAll(): Promise<any[]> {
        return [{ message: 'FindAll is disabled for file logging. Check /logs directory.' }];
    }

    async deleteOldLogs(): Promise<number> {
        return 0; // Handled automatically by Winston DailyRotateFile
    }
}
