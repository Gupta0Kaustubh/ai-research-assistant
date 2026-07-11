import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { ReportsResolver } from './reports.resolver';
import { IdGeneratorService } from './id-generator/id-generator.service';
import { UsersModule } from '../users/users.module';
import { AuthGuard } from './guards/auth.guard';
import { AgentClientService } from '../agent/agent-client.service';

@Module({
  imports: [HttpModule, UsersModule],
  controllers: [ReportsController],
  providers: [
    ReportsService,
    IdGeneratorService,
    ReportsResolver,
    AuthGuard,
    AgentClientService,
  ],
})
export class ReportsModule {}