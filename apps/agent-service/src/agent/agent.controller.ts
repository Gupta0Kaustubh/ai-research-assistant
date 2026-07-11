import { Controller, Post, Body } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

interface ResearchJobDto {
  reportId: string;
  topic: string;
}

@Controller('agent')
export class AgentController {
  // HTTP endpoint — still used by gateway for direct HTTP routing
  @Post('research')
  research(@Body() dto: ResearchJobDto) {
    console.log(`[AgentService] HTTP research job received:`);
    console.log(`  reportId: ${dto.reportId}`);
    console.log(`  topic:    ${dto.topic}`);
    return { accepted: true };
  }

  // Redis microservice handler — listens for async events from report-service
  @MessagePattern('research.requested')
  async handleResearchRequest(@Payload() data: { reportId: string; topic: string }) {
    console.log(`[AgentService] Redis event received: research.requested`);
    console.log(`  reportId: ${data.reportId}`);
    console.log(`  topic:    ${data.topic}`);
    // Real AI research loop comes in Module 6.
    // For now: just acknowledge the job was received.
    return { received: true };
  }
}