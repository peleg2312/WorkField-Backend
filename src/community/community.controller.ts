import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CommunityService } from './community.service';
import { CreateCommunityMemberDto } from './dto/create-community-member.dto';
import { UpdateCommunityMemberDto } from './dto/update-community-member.dto';
import { GetCommunityMembersFilterDto } from './dto/get-community-members-filter.dto';
import { ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { RequestStatus } from './community-member.entity';

@ApiTags('community')
@Controller('community')
export class CommunityController {
    constructor(private readonly communityService: CommunityService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new community member' })
    create(@Body() createMemberDto: CreateCommunityMemberDto) {
        return this.communityService.create(createMemberDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all community members with optional filters' })
    @ApiQuery({ name: 'role', required: false, type: String })
    @ApiQuery({ name: 'requestStatus', enum: RequestStatus, required: false })
    @ApiQuery({ name: 'minCommissionRate', required: false, type: Number })
    @ApiQuery({ name: 'maxCommissionRate', required: false, type: Number })
    findAll(@Query() filterDto: GetCommunityMembersFilterDto) {
        return this.communityService.findAll(filterDto);
    }

    @Get('stats/by-role')
    @ApiOperation({ summary: 'Get statistics grouped by role' })
    getStatsByRole() {
        return this.communityService.getStatsByRole();
    }

    @Get('user/:userId')
    @ApiOperation({ summary: 'Get community member by user ID' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    findByUserId(@Param('userId') userId: string) {
        return this.communityService.findByUserId(+userId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get community member by member ID' })
    @ApiParam({ name: 'id', description: 'Member ID' })
    findOne(@Param('id') id: string) {
        return this.communityService.findOne(+id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a community member' })
    @ApiParam({ name: 'id', description: 'Member ID' })
    update(@Param('id') id: string, @Body() updateMemberDto: UpdateCommunityMemberDto) {
        return this.communityService.update(+id, updateMemberDto);
    }

    @Patch(':id/status')
    @ApiOperation({ summary: 'Update community member status' })
    @ApiParam({ name: 'id', description: 'Member ID' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    enum: ['Pending', 'Approved', 'Rejected', 'Active', 'Inactive']
                }
            }
        }
    })
    updateStatus(@Param('id') id: string, @Body('status') status: RequestStatus) {
        return this.communityService.updateStatus(+id, status);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a community member' })
    @ApiParam({ name: 'id', description: 'Member ID' })
    remove(@Param('id') id: string) {
        return this.communityService.remove(+id);
    }
}
