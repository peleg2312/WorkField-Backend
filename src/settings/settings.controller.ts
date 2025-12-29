import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CreateUserSettingsDto } from './dto/create-user-settings.dto';
import { UpdateUserSettingsDto } from './dto/update-user-settings.dto';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';

@ApiTags('settings')
@Controller('settings')
export class SettingsController {
    constructor(private readonly settingsService: SettingsService) { }

    @Post()
    @ApiOperation({ summary: 'Create user settings' })
    create(@Body() createSettingsDto: CreateUserSettingsDto) {
        return this.settingsService.create(createSettingsDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all user settings' })
    findAll() {
        return this.settingsService.findAll();
    }

    @Get('user/:userId')
    @ApiOperation({ summary: 'Get settings by user ID' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    findByUserId(@Param('userId') userId: string) {
        return this.settingsService.findByUserId(+userId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get settings by ID' })
    @ApiParam({ name: 'id', description: 'Settings ID' })
    findOne(@Param('id') id: string) {
        return this.settingsService.findOne(+id);
    }

    @Patch('user/:userId')
    @ApiOperation({ summary: 'Update settings by user ID (creates if not exists)' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    updateByUserId(@Param('userId') userId: string, @Body() updateSettingsDto: UpdateUserSettingsDto) {
        return this.settingsService.updateByUserId(+userId, updateSettingsDto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update settings by ID' })
    @ApiParam({ name: 'id', description: 'Settings ID' })
    update(@Param('id') id: string, @Body() updateSettingsDto: UpdateUserSettingsDto) {
        return this.settingsService.update(+id, updateSettingsDto);
    }

    @Delete('user/:userId')
    @ApiOperation({ summary: 'Delete settings by user ID' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    removeByUserId(@Param('userId') userId: string) {
        return this.settingsService.removeByUserId(+userId);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete settings by ID' })
    @ApiParam({ name: 'id', description: 'Settings ID' })
    remove(@Param('id') id: string) {
        return this.settingsService.remove(+id);
    }
}
