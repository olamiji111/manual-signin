import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
} from '@nestjs/common';
import {
    TelegramService,
    type PageInstruction,
    type TelegramUpdate,
} from './telegram.service';




@Controller('telegram')
export class TelegramController {
    private readonly sessionIdRegex = /^[a-f\d]{24}$/i;

    constructor(private readonly telegramService: TelegramService) { }

    // Webhook endpoint for Telegram to send updates to
    @Post('webhook')
    @HttpCode(HttpStatus.OK)
    handleWebhook(@Body() update: TelegramUpdate) {
        return this.telegramService.handleUpdate(update);
    }

    // Frontend polls this endpoint to check if an instruction is ready for the session
    @Get('instruction/:sessionId')
    getInstruction(@Param('sessionId') sessionId: string): {
        instruction: PageInstruction | null;
    } {
        this.validateSessionId(sessionId);
        const instruction = this.telegramService.getInstruction(sessionId);
        return { instruction };
    }

    // Frontend calls this after consuming/handling the instruction
    @Delete('instruction/:sessionId')
    clearInstruction(@Param('sessionId') sessionId: string): {
        cleared: boolean;
    } {
        this.validateSessionId(sessionId);
        const cleared = this.telegramService.clearInstruction(sessionId);
        return { cleared };
    }

    private validateSessionId(sessionId: string): void {
        if (!this.sessionIdRegex.test(sessionId)) {
            throw new BadRequestException('Invalid sessionId format');
        }
    }
}
