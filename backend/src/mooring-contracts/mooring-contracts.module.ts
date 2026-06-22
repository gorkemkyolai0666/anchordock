import { Module } from '@nestjs/common';
import { MooringContractsController } from './mooring-contracts.controller';
import { MooringContractsService } from './mooring-contracts.service';

@Module({
  controllers: [MooringContractsController],
  providers: [MooringContractsService],
})
export class MooringContractsModule {}
