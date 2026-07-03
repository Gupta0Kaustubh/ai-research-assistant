import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UseFilters,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportStatus } from './entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { ApiKeyGuard } from './guards/api-key.guard';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { HttpExceptionFilter } from '../common/filters/http-exception.filter';

@Controller('reports')
@UseGuards(ApiKeyGuard)
@UseInterceptors(LoggingInterceptor)
@UseFilters(HttpExceptionFilter)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  findAll() {
    return this.reportsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reportsService.findOne(id);
  }

  @Post()
  create(@Body() createReportDto: CreateReportDto) {
    return this.reportsService.create(createReportDto.topic);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { status: ReportStatus; content?: string },
  ) {
    return this.reportsService.updateStatus(id, body.status, body.content);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reportsService.remove(id);
  }
}