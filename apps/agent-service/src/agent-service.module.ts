import { Module } from '@nestjs/common';
import { AgentController } from './agent/agent.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AgentController],
})
export class AgentServiceModule {}