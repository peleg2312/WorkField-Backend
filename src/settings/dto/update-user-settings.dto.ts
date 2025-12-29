import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateUserSettingsDto } from './create-user-settings.dto';

// Omit userId from update DTO since settings are updated by userId, not changed
export class UpdateUserSettingsDto extends PartialType(
    OmitType(CreateUserSettingsDto, ['userId'] as const)
) { }
