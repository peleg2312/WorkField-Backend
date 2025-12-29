import { Module, Global, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { LoggingService } from './logging.service';
import { LoggingMiddleware } from './logging.middleware';

@Global()
@Module({
    providers: [LoggingService],
    exports: [LoggingService],
})
export class LoggingModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(LoggingMiddleware).forRoutes('*');
    }
}
