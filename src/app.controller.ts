import { Controller, Get, Next, Param, Req, Res } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { join, normalize, resolve } from 'path';
import { existsSync } from 'fs';

@Controller()
export class AppController {
  private readonly baseDir = resolve(process.cwd(), 'public', 'path', 'password');
  @Get()
  loadIndex(@Res() res: Response) {
    return res.sendFile(join(process.cwd(), 'public', 'index.html'));
  }

  @Get('*splat')
  loadFolderFiles(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
  ) {
    // Let API routes like /account/:sessionId/email pass through to AccountController
    if (req.path.startsWith('/account')) {
      return next();
    }

    let decodedPath = decodeURIComponent(req.path);

    decodedPath = decodedPath.replace(
      /^\/[^/]+\/password(\/.*)?$/,
      '/path/password$1',
    );

    if (decodedPath.endsWith('/')) {
      decodedPath += 'index.html';
    }

    const safePath = normalize(decodedPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = join(process.cwd(), 'public', safePath);

    if (!existsSync(fullPath)) {
      return res.status(404).send(`Not found: ${fullPath}`);
    }

    return res.sendFile(fullPath);
  }

  @Get(':sessionId/password')
  loadPasswordPage(
    @Param('sessionId') sessionId: string,
    @Res() res: Response,
  ) {
    const indexPath = join(this.baseDir, 'index.html'); // change to your actual HTML filename
    if (!existsSync(indexPath)) {
      return res.status(404).send('Password page not found');
    }
    return res.sendFile(indexPath);
  }

  // 2. Serves CSS, JS, and images requested relative to /:sessionId/password/*
  @Get(':sessionId/password/*splat')
  loadPasswordAssets(
    @Param('sessionId') sessionId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const rawSplat = (req.params as any).splat;
    const requestedPath = Array.isArray(rawSplat)
      ? rawSplat.join('/')
      : rawSplat || 'index.html';

    // Safely resolve and prevent directory traversal
    const fullPath = resolve(this.baseDir, requestedPath);

    if (!fullPath.startsWith(this.baseDir)) {
      return res.status(400).send('Invalid path');
    }

    if (!existsSync(fullPath)) {
      return res.status(404).send('File not found');
    }

    return res.sendFile(fullPath);
  }
}
