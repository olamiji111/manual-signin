import { registerAs } from '@nestjs/config';

export const notificationsConfig = registerAs('notifications', () => ({
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
}));