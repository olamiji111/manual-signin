import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { Session, SessionSchema } from './schema/session.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: Session.name,
                schema: SessionSchema,
            },
        ]),
    ],
    controllers: [AccountController],
    providers: [AccountService],
    exports: [AccountService],
})
export class AccountModule { }