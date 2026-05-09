import { Module } from '@nestjs/common';
import { TableController } from './table.controller';
// import { TableService } from './table.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [TableController],
  providers: [PrismaService], // TableService 将在未来实现
  exports: [],
})
export class TableModule {}
