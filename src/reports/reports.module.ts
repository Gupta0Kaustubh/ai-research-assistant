import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { IdGeneratorService } from './id-generator/id-generator.service';
import { ReportsResolver } from './reports.resolver';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [ReportsController],
  providers: [ReportsService, IdGeneratorService, ReportsResolver]
})
export class ReportsModule {}
