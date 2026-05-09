import { Module } from '@nestjs/common';
import { RecordController } from './record.controller';
import { RecordService } from './services/record.service';
import { FieldValidatorService } from './services/field-validator.service';
import { QueryBuilderService } from './services/query-builder.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [RecordController],
  providers: [RecordService, FieldValidatorService, QueryBuilderService, PrismaService],
  exports: [RecordService],
})
export class RecordModule {}
