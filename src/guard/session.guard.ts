import {
    Injectable,
    CanActivate,
    ExecutionContext,
    NotFoundException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { AccountService } from "../account/account.service" // Adjust path as needed

export interface SessionDetails {
    sessionId: string;
    email: string;
    ipAddress: string;
    deviceName: string;
}

// Extend Express Request so your controller can access `req.sessionDetails`
declare module 'express-serve-static-core' {
    interface Request {
        sessionDetails?: SessionDetails;
    }
}

@Injectable()
export class SessionGuard implements CanActivate {
    constructor(private readonly accountService: AccountService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const http = context.switchToHttp();
        const req = http.getRequest<Request>();
        const res = http.getResponse<Response>();

        // 1. Skip DB lookup for static asset requests
        const rawSplat = (req.params as any)?.splat;
        const isAssetRequest =
            Array.isArray(rawSplat) ? rawSplat.length > 0 : Boolean(rawSplat);

        if (isAssetRequest) {
            return true;
        }

        // 2. Validate MongoDB ObjectId
        const sessionId = req.params.sessionId;
        if (typeof sessionId !== 'string' || !isValidObjectId(sessionId)) {
            return this.handleInvalidSession(res);
        }

        // 3. Verify browser cookie matches the URL's sessionId (prevents copied URLs)
        const cookieSessionId = req.cookies?.active_session;
        if (!cookieSessionId || cookieSessionId !== sessionId) {
            return this.handleInvalidSession(res);
        }

        // 4. Look up session & verify IP
        try {
            const details = await this.accountService.getSessionDetailsById(sessionId);

            if (details.ipAddress && details.ipAddress !== req.ip) {
                return this.handleInvalidSession(res);
            }

            req.sessionDetails = {
                sessionId,
                ...details,
            };

            return true;
        } catch (error) {
            if (error instanceof NotFoundException) {
                return this.handleInvalidSession(res);
            }
            throw error;
        }
    }

    private handleInvalidSession(res: Response): boolean {
        res.redirect('/');
        return false;
    }
}
