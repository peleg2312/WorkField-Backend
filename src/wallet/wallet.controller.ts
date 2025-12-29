import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { CreateWalletTransactionDto } from './dto/create-wallet-transaction.dto';
import { UpdateWalletTransactionDto } from './dto/update-wallet-transaction.dto';
import { GetWalletTransactionsFilterDto } from './dto/get-wallet-transactions-filter.dto';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { TransactionType } from './wallet-transaction.entity';

@ApiTags('wallet')
@Controller('wallet')
export class WalletController {
    constructor(private readonly walletService: WalletService) { }

    @Post('transactions')
    @ApiOperation({ summary: 'Create a new wallet transaction' })
    create(@Body() createTransactionDto: CreateWalletTransactionDto) {
        return this.walletService.create(createTransactionDto);
    }

    @Get('transactions')
    @ApiOperation({ summary: 'Get all transactions with optional filters' })
    @ApiQuery({ name: 'userId', required: false, type: Number })
    @ApiQuery({ name: 'transactionType', enum: TransactionType, required: false })
    @ApiQuery({ name: 'startDate', required: false, example: '2025-01-01T00:00:00Z' })
    @ApiQuery({ name: 'endDate', required: false, example: '2025-12-31T23:59:59Z' })
    findAll(@Query() filterDto: GetWalletTransactionsFilterDto) {
        return this.walletService.findAll(filterDto);
    }

    @Get('balance/:userId')
    @ApiOperation({ summary: 'Get wallet balance for a user' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    getBalance(@Param('userId') userId: string) {
        return this.walletService.getBalanceByUserId(+userId);
    }

    @Get('history/:userId')
    @ApiOperation({ summary: 'Get transaction history for a user with summary' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    @ApiQuery({ name: 'startDate', required: false, example: '2025-01-01T00:00:00Z' })
    @ApiQuery({ name: 'endDate', required: false, example: '2025-12-31T23:59:59Z' })
    getHistory(
        @Param('userId') userId: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string
    ) {
        return this.walletService.getTransactionHistory(+userId, startDate, endDate);
    }

    @Get('transactions/user/:userId')
    @ApiOperation({ summary: 'Get all transactions for a specific user' })
    @ApiParam({ name: 'userId', description: 'User ID' })
    findByUserId(@Param('userId') userId: string) {
        return this.walletService.findByUserId(+userId);
    }

    @Get('transactions/:id')
    @ApiOperation({ summary: 'Get transaction by ID' })
    @ApiParam({ name: 'id', description: 'Transaction ID' })
    findOne(@Param('id') id: string) {
        return this.walletService.findOne(+id);
    }

    @Patch('transactions/:id')
    @ApiOperation({ summary: 'Update a transaction' })
    @ApiParam({ name: 'id', description: 'Transaction ID' })
    update(@Param('id') id: string, @Body() updateTransactionDto: UpdateWalletTransactionDto) {
        return this.walletService.update(+id, updateTransactionDto);
    }

    @Delete('transactions/:id')
    @ApiOperation({ summary: 'Delete a transaction' })
    @ApiParam({ name: 'id', description: 'Transaction ID' })
    remove(@Param('id') id: string) {
        return this.walletService.remove(+id);
    }
}
