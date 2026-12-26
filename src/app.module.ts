import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { mongooseConfig } from './config/mongoose';
import { notificationsConfig } from './config/notifications.config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { AccountModule } from './account/account.module';
import { TelegramModule } from './telegram/telegram.module';

@Module({
  imports: [
    AccountModule,
    TelegramModule,

    ConfigModule.forRoot({
      isGlobal: true,
      load: [mongooseConfig, notificationsConfig],
    }),

    // MongoDB Database Connection
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('mongoose.uri'),
        onConnectionCreate: (connection: Connection) => {
          connection.on('connected', () => {
            console.log('Database connected successfully');
          });
          connection.on('error', (err) => {
            console.error('Database connection error:', err);
          });
          connection.on('disconnected', () => {
            console.log('Database disconnected');
          });
          return connection;
        },
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
