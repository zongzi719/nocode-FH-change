import { Module } from '@nestjs/common';
import { FieldController } from './field.controller';
import { FieldService } from './field.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [FieldController],
  providers: [FieldService, PrismaService],
  exports: [FieldService],
})
export class FieldModule {}
