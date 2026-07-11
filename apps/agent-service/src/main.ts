import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AgentServiceModule } from './agent-service.module';

async function bootstrap() {
  const app = await NestFactory.create(AgentServiceModule);

  const redisHost = process.env.REDIS_HOST || 'localhost';
  const redisPort = parseInt(process.env.REDIS_PORT || '6379');

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.REDIS,
    options: {
      host: redisHost,
      port: redisPort,
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.PORT || 3003);

  console.log(`Agent service running on port ${process.env.PORT || 3003}`);
  console.log(`Agent service Redis listener connected to ${redisHost}:${redisPort}`);
}
bootstrap();