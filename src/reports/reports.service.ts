import { Injectable, NotFoundException } from '@nestjs/common';
import { Report, ReportStatus } from './entities/report.entity';
import { IdGeneratorService } from './id-generator/id-generator.service';

@Injectable()
export class ReportsService {
    private reports: Report[] = [];

    constructor(private readonly idGenerator: IdGeneratorService) {}

    create(topic: string): Report {
        const report: Report = {
        id: this.idGenerator.generate(),
        topic,
        status: ReportStatus.PENDING,
        createdAt: new Date(),
        createdBy: 'user-1',
        };
        this.reports.push(report);
        return report;
    }

    findAll(): Report[] {
        return this.reports;
    }

    findOne(id: string): Report {
        const report = this.reports.find((r) => r.id === id);
        if (!report) {
        throw new NotFoundException(`Report with id ${id} not found`);
        }
        return report;
    }

    updateStatus(id: string, status: ReportStatus, content?: string): Report {
        const report = this.findOne(id);
        report.status = status;
        if (content !== undefined) {
        report.content = content;
        }
        return report;
    }

    remove(id: string): void {
        const report = this.findOne(id);
        this.reports = this.reports.filter((r) => r.id !== id);
    }
}
