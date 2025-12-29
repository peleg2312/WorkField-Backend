import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateCommunityMemberDto } from './create-community-member.dto';

// Omit userId from update DTO since it's unique and shouldn't be changed
export class UpdateCommunityMemberDto extends PartialType(
    OmitType(CreateCommunityMemberDto, ['userId'] as const)
) { }
