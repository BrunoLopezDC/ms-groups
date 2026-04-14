import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './db/database.module';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [DatabaseModule], // <-- Agregamos el módulo de BD
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}