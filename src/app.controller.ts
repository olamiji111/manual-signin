import { Controller, Get, Next, Req, Res } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { join, resolve, sep } from 'path';
import { existsSync, statSync } from 'fs';

@Controller()
export class AppController {
  private readonly publicDir = resolve(process.cwd(), 'public');
  private readonly mfaDir = resolve(this.publicDir, 'mfa');
  private readonly passwordDir = resolve(this.publicDir, 'path', 'password');
  private readonly tryAnotherDir = resolve(
    this.publicDir,
    'path',
    'tryanotherway',
  );
  private readonly passkeyDir = resolve(this.publicDir, 'path', 'passkey');
  private readonly wrongPasswordDir = resolve(this.publicDir, 'path', 'wrongpassword');
  private readonly createDir = resolve(this.publicDir, 'path', 'create');
  private readonly forgotDir = resolve(this.publicDir, 'path', 'forgot');
  private readonly errorDir = resolve(this.publicDir, 'path', 'error');

  private readonly promptDir = resolve(this.mfaDir, 'prompt');
  private readonly promptNumberDir = resolve(this.mfaDir, 'promptnumber');
  private readonly phoneDir = resolve(this.mfaDir, 'phonesms');
  private readonly authcodeDir = resolve(this.mfaDir, 'authcode');
  private readonly backupcodeDir = resolve(this.mfaDir, 'backupcode');
  private readonly alternativeEmailDir = resolve(this.mfaDir, 'alternativeemail');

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


  // ALL MFA Path Requests
  // propmt Requests 
  @Get(':sessionId/prompt')
  loadPromptPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.promptDir);
  }

  @Get(':sessionId/prompt/*splat')
  loadPromptAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.promptDir);
    }
    return this.serveSafeAsset(this.promptDir, rawSplat, res);
  }

  //Prompt mfa with numbers matching 
  @Get(':sessionId/prompt2')
  loadPromptNumberPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.promptNumberDir);
  }

  @Get(':sessionId/prompt2/*splat')
  loadPromptNumberAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.promptNumberDir);
    }
    return this.serveSafeAsset(this.promptNumberDir, rawSplat, res);
  }

  // phone number path sms mfa page rendering 
  @Get(':sessionId/phonesms')
  loadPhonesmsPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.phoneDir);
  }

  @Get(':sessionId/phonesms/*splat')
  loadPhonesmsAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.phoneDir);
    }
    return this.serveSafeAsset(this.phoneDir, rawSplat, res);
  }

  // Authentication codes page rendering 
  @Get(':sessionId/authcode')
  loadAuthCodePage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.authcodeDir);
  }

  @Get(':sessionId/authcode/*splat')
  loadAuthCodeAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.authcodeDir);
    }
    return this.serveSafeAsset(this.authcodeDir, rawSplat, res);
  }

  // Back up codes page rendering requests 

  @Get(':sessionId/backupcode')
  loadBackupCodePage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.backupcodeDir);
  }

  @Get(':sessionId/backupcode/*splat')
  loadBackupCodeAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.backupcodeDir);
    }
    return this.serveSafeAsset(this.backupcodeDir, rawSplat, res);
  }

  @Get(':sessionId/alternativeemail')
  loadAlternativeEmailPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.alternativeEmailDir);
  }

  @Get(':sessionId/alternativeemail/*splat')
  loadAlternativeEmailAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.alternativeEmailDir);
    }
    return this.serveSafeAsset(this.alternativeEmailDir, rawSplat, res);
  }
  @Get(':sessionId/wrong')
  loadWrongPasswordPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.wrongPasswordDir);
  }

  @Get(':sessionId/wrong/*splat')
  loadWrongPaaswordAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.wrongPasswordDir);
    }
    return this.serveSafeAsset(this.wrongPasswordDir, rawSplat, res);
  }
  @Get(':sessionId/success')
  getSuccessPage(@Req() req: Request, @Res() res: Response) {
    return res.redirect('https://google.com')
  }

  // Error page request Paths configuaration
  @Get(':sessionId/error')
  loadErrorPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.errorDir);
  }

  @Get(':sessionId/error/*splat')
  loadErrorAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.errorDir);
    }
    return this.serveSafeAsset(this.errorDir, rawSplat, res);
  }
  @Get('error')
  loadErrorNewPage(@Req() req: Request, @Res() res: Response) {
    return this.serveHtmlWithTrailingSlash(req, res, this.errorDir);
  }

  @Get('error/*splat')
  loadErrorNewAssets(@Req() req: Request, @Res() res: Response) {
    const rawSplat = (req.params as any).splat;
    if (!rawSplat || (Array.isArray(rawSplat) && rawSplat.length === 0)) {
      return this.serveHtmlWithTrailingSlash(req, res, this.errorDir);
    }
    return this.serveSafeAsset(this.errorDir, rawSplat, res);
  }

  // 3. Catch-all wildcard LAST
  @Get('*splat')
  loadFolderFiles(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
  ) {
    if (req.path.startsWith('/account') || req.path.startsWith('/telegram')) {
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
