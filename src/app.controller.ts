import { Controller, Get, Next, Req, Res } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { join, resolve, sep } from 'path';
import { existsSync, statSync } from 'fs';

@Controller()
export class AppController {
  private readonly publicDir = resolve(process.cwd(), 'public');
  private readonly passwordDir = resolve(this.publicDir, 'path', 'password');
  private readonly tryAnotherDir = resolve(
    this.publicDir,
    'path',
    'tryanotherway',
  );
  private readonly passkeyDir = resolve(this.publicDir, 'path', 'passkey');
  private readonly createDir = resolve(this.publicDir, 'path', 'create');
  private readonly forgotDir = resolve(this.publicDir, 'path', 'forgot');


  @Get()
  loadIndex(@Res() res: Response) {
    return res.sendFile(join(this.publicDir, 'index.html'));
  }

  // create route for create account Page 
  // Create account routes
  @Get('createaccount')
  loadCreateAccountPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.createDir);
  }

  @Get('createaccount/*splat')
  loadCreateAccountAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.createDir);
    }
    return this.serveSafeAsset(this.createDir, rawSplat, res);
  }

  //configuring the forgot email routes
  @Get('forgot-email')
  loadForgotPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.forgotDir);
  }

  @Get('forgot-email/*splat')
  loadForgotAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.createDir);
    }
    return this.serveSafeAsset(this.createDir, rawSplat, res);
  }



  // 1. Specific sub-routes FIRST: /tryanotherway & /passkey
  @Get(':sessionId/password/tryanotherway')
  loadTryAnotherWay(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.tryAnotherDir);
  }

  @Get(':sessionId/password/tryanotherway/*splat')
  loadTryAnotherWayAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.tryAnotherDir);
    }
    return this.serveSafeAsset(this.tryAnotherDir, rawSplat, res);
  }

  @Get(':sessionId/password/passkey')
  loadPasskeyPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.passkeyDir);
  }

  @Get(':sessionId/password/passkey/*splat')
  loadPasskeyAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.passkeyDir);
    }
    return this.serveSafeAsset(this.passkeyDir, rawSplat, res);
  }

  // 2. General /password routes SECOND
  @Get(':sessionId/password')
  loadPasswordPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.passwordDir);
  }

  @Get(':sessionId/password/*splat')
  loadPasswordAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.passwordDir);
    }
    return this.serveSafeAsset(this.passwordDir, rawSplat, res);
  }




  // 3. Catch-all wildcard LAST
  @Get('*splat')
  loadFolderFiles(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
  ) {
    if (req.path.startsWith('/account')) {
      return next();
    }

    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      return res.status(400).send('Bad Request');
    }

    if (decodedPath.endsWith('/')) {
      decodedPath += 'index.html';
    }

    const relativePath = decodedPath.replace(/^\/+/, '');
    return this.serveSafeAsset(this.publicDir, relativePath, res);
  }

  private serveHtmlWithTrailingSlash(req: Request, res: Response, dir: string) {
    if (!req.path.endsWith('/')) {
      const query = req.url.includes('?')
        ? req.url.slice(req.url.indexOf('?'))
        : '';
      return res.redirect(301, `${req.path}/${query}`);
    }

    const indexPath = join(dir, 'index.html');
    if (!existsSync(indexPath)) {
      return res.status(404).send('Page not found');
    }
    return res.sendFile(indexPath);
  }

  private serveSafeAsset(
    rootDir: string,
    rawSplat: string | string[],
    res: Response,
  ) {
    const requestedPath = Array.isArray(rawSplat)
      ? rawSplat.join('/')
      : rawSplat || 'index.html';

    const fullPath = resolve(rootDir, requestedPath);
    const safeRoot = rootDir.endsWith(sep) ? rootDir : rootDir + sep;

    if (!fullPath.startsWith(safeRoot)) {
      return res.status(400).send('Invalid path');
    }

    if (!existsSync(fullPath) || statSync(fullPath).isDirectory()) {
      return res.status(404).send('File not found');
    }

    return res.sendFile(fullPath);
  }
}
