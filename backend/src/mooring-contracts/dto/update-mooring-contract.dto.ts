import { PartialType } from '@nestjs/mapped-types';
import { CreateMooringContractDto } from './create-mooring-contract.dto';

export class UpdateMooringContractDto extends PartialType(CreateMooringContractDto) {}
