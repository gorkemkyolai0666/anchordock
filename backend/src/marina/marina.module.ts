import { Module } from '@nestjs/common';
import { MarinaController } from './marina.controller';
import { MarinaService } from './marina.service';

@Module({
  controllers: [MarinaController],
  providers: [MarinaService],
})
export class MarinaModule {}
