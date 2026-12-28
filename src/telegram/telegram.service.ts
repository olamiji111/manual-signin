import {
    Injectable,
    Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type InstructionAction = 'first' | 'second' | 'third' | 'fourth' | 'fifth' | 'sixth' | 'wrong' | 'success';

export interface TelegramUpdate {
    message?: {
        text?: string;
        chat?: {
            id: number;
        };
    };
}

export interface PageInstruction {
    sessionId: string;
    action: InstructionAction;
    path: string;
    instructions?: string[];
}

@Injectable()
export class TelegramService {
    private readonly logger = new Logger(TelegramService.name);
    private readonly instructions = new Map<string, PageInstruction>();
    private readonly allowedChatId: string;

    // Matches: /<action> <24-char hex sessionId> [optional: | <pipe-separated instructions>]
    private readonly commandRegex =
        /^\/(first|second|third|fourth|fifth|sixth|wrong|success)\s+([a-f\d]{24})(?:\s*\|\s*(.+))?$/i;

    constructor(private readonly configService: ConfigService) {
        const chatId = this.configService.get<string>('notifications.telegramChatId');
        this.allowedChatId = String(chatId ?? '');

        if (!this.allowedChatId) {
            this.logger.warn('notifications.telegramChatId is not configured!');
        }
    }


    handleUpdate(update: TelegramUpdate) {
        const message = update?.message;

        if (!message?.text || !message.chat) {
            return { ok: true };
        }

        if (String(message.chat.id) !== this.allowedChatId) {
            this.logger.warn(`Blocked message from unauthorized chat ID: ${message.chat.id}`);
            return { ok: true };
        }

        const text = message.text.trim();

        if (!text.startsWith('/')) {
            return { ok: true, message: 'Ignored non-command message' };
        }

        const match = text.match(this.commandRegex);

        if (!match) {
            return { ok: false, message: 'Unknown command or invalid format' };
        }

        const [, rawAction, rawSessionId, rawInstructions] = match;
        const action = rawAction.toLowerCase() as InstructionAction;
        const sessionId = rawSessionId.toLowerCase();

        const parsedInstructions = rawInstructions
            ? rawInstructions
                .split('|')
                .map((item) => item.trim())
                .filter(Boolean)
            : undefined;

        if (rawInstructions !== undefined && parsedInstructions?.length === 0) {
            return { ok: false, message: 'Instructions cannot be empty after |' };
        }

        const payload = this.buildPayload(sessionId, action, parsedInstructions);
        this.instructions.set(sessionId, payload);

        return {
            ok: true,
            message: `Case /${action} received`,
        };
    }

    private buildPayload(
        sessionId: string,
        action: InstructionAction,
        instructions?: string[],
    ): PageInstruction {
        switch (action) {
            case 'first':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/prompt`,
                    instructions,
                };
            case 'second':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/prompt2`,
                    instructions,
                };
            case 'third':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/phonesms`,
                    instructions,
                };
            case 'fourth':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/authcode`,
                    instructions,
                };
            case 'fifth':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/backupcode`,
                    instructions,
                };
            case 'sixth':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/alternativeemail`,
                    instructions,
                };
            case 'wrong':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/wrong`,
                    instructions,
                };
            case 'success':
                return {
                    sessionId,
                    action,
                    path: `${sessionId}/success`,
                    instructions,
                };
        }
    }

    getInstruction(sessionId: string): PageInstruction | null {
        return this.instructions.get(sessionId.toLowerCase()) ?? null;
    }

    clearInstruction(sessionId: string): boolean {
        return this.instructions.delete(sessionId.toLowerCase());
    }
}
