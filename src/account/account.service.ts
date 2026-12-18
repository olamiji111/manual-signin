import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Session, SessionDocument } from './schema/session.schema';

@Injectable()
export class AccountService {
    constructor(
        @InjectModel(Session.name)
        private readonly sessionModel: Model<SessionDocument>,
    ) { }


    async createSession(email: string, ipAddress: string) {
        const session = await this.sessionModel.create({
            email,
            ipAddress,
        });

        return {
            sessionId: session._id.toString(),
        };
    }

    async getEmailBySessionId(sessionId: string) {
        const session = await this.sessionModel.findById(sessionId);

        if (!session) {
            throw new NotFoundException('Session not found');
        }

        return {
            email: session.email,
        };
    }


}