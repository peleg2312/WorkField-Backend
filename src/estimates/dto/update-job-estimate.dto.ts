import { PartialType } from '@nestjs/swagger';
import { CreateJobEstimateDto } from './create-job-estimate.dto';

export class UpdateJobEstimateDto extends PartialType(CreateJobEstimateDto) { }
