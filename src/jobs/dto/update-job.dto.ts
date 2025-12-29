import { PartialType } from '@nestjs/swagger'; // Or mapped-types if swagger not used, but we installed swagger
import { CreateJobDto } from './create-job.dto';

export class UpdateJobDto extends PartialType(CreateJobDto) { }
