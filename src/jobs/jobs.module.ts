import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { PricingService } from './pricing.service';

@Module({
    controllers: [JobsController],
    providers: [JobsService, PricingService],
})
export class JobsModule { }
