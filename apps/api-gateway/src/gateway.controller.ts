import {
  Controller,
  All,
  Req,
  Res,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { firstValueFrom } from 'rxjs';
import { GatewayAuthGuard } from './guards/gateway-auth.guard';

@Controller()
export class GatewayController {
  private readonly logger = new Logger(GatewayController.name);
  private readonly authServiceUrl: string;
  private readonly reportServiceUrl: string;
  private readonly agentServiceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.authServiceUrl = this.configService.get<string>('AUTH_SERVICE_URL', 'http://localhost:3001');
    this.reportServiceUrl = this.configService.get<string>('REPORT_SERVICE_URL', 'http://localhost:3002');
    this.agentServiceUrl = this.configService.get<string>('AGENT_SERVICE_URL', 'http://localhost:3003');
  }

  @All('auth/*path')
  async forwardAuth(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res, this.authServiceUrl);
  }

  @All('reports/*path')
  @UseGuards(GatewayAuthGuard)
  async forwardReports(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res, this.reportServiceUrl);
  }

  @All('agent/*path')
  @UseGuards(GatewayAuthGuard)
  async forwardAgent(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res, this.agentServiceUrl);
  }

  @All('graphql')
  @UseGuards(GatewayAuthGuard)
  async forwardGraphQL(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res, this.reportServiceUrl);
  }

  private async forward(req: Request, res: Response, baseUrl: string) {
    const url = `${baseUrl}${req.path}`;
    const userId = (req as any).userId;

    const headers: Record<string, string> = {
      'content-type': req.headers['content-type'] || 'application/json',
    };

    if (userId) {
      headers['x-user-id'] = userId;
    }

    this.logger.log(`Forwarding ${req.method} ${req.path} → ${url}`);

    try {
      const response = await firstValueFrom(
        this.httpService.request({
          method: req.method as any,
          url,
          data: req.body,
          headers,
          validateStatus: () => true,
        }),
      );

      res.status(response.status).json(response.data);
    } catch (error) {
      this.logger.error(`Forward failed: ${error instanceof Error ? error.message : String(error)}`);
      res.status(502).json({
        statusCode: 502,
        message: 'Bad Gateway — downstream service unavailable',
      });
    }
  }
}