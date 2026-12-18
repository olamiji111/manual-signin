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

    const session = await this.accountService.createSession(
      email,
      ipAddress,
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
}