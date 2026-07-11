import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

@Injectable()
export class AgentClientService implements OnModuleDestroy {
  private readonly logger = new Logger(AgentClientService.name);
  private readonly client: ClientProxy;

  constructor(private readonly configService: ConfigService) {
    const redisHost = this.configService.get<string>('REDIS_HOST', 'localhost');
    const redisPort = this.configService.get<number>('REDIS_PORT', 6379);

    this.client = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: {
        host: redisHost,
        port: redisPort,
      },
    });
  }

  async onModuleDestroy() {
    await this.client.close();
  }

  async triggerResearch(reportId: string, topic: string): Promise<void> {
    this.logger.log(`Emitting research.requested for report ${reportId}`);
    this.client.emit('research.requested', { reportId, topic });
  }
}