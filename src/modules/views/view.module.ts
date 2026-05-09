import { Module } from '@nestjs/common';
import { ViewController } from './view.controller';
// import { ViewService } from './view.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [ViewController],
  providers: [PrismaService], // ViewService 将在未来实现
  exports: [],
})
export class ViewModule {}
