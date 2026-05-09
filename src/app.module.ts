import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './modules/prisma/prisma.service';
import { RecordModule } from './modules/records/record.module';
import { TableModule } from './modules/tables/table.module';
import { FieldModule } from './modules/fields/field.module';
import { ViewModule } from './modules/views/view.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    TableModule,
    FieldModule,
    ViewModule,
    RecordModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
