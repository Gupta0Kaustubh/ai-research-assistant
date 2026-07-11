import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportStatus } from './entities/report-status.enum';
import { IdGeneratorService } from './id-generator/id-generator.service';

// A predictable fake for IdGeneratorService
const mockIdGenerator = {
  generate: jest.fn().mockReturnValue('test-id-123'),
};

describe('ReportsService', () => {
  let service: ReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: IdGeneratorService,
          useValue: mockIdGenerator,
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ── Test 1 ──────────────────────────────────────────────
  describe('create()', () => {
    it('returns a report with status PENDING and a generated id', () => {
      const report = service.create('AI safety');

      expect(report.id).toBe('test-id-123');
      expect(report.topic).toBe('AI safety');
      expect(report.status).toBe(ReportStatus.PENDING);
      expect(report.createdAt).toBeInstanceOf(Date);
      expect(mockIdGenerator.generate).toHaveBeenCalledTimes(1);
    });
  });

  // ── Test 2 ──────────────────────────────────────────────
  describe('updateStatus()', () => {
    it('updates and returns the report with the new status', () => {
      // Arrange — create a report first so there is something to update
      const created = service.create('AI safety');

      // Act
      const updated = service.updateStatus(created.id, ReportStatus.COMPLETED, 'Report content here');

      // Assert
      expect(updated.id).toBe(created.id);
      expect(updated.status).toBe(ReportStatus.COMPLETED);
      expect(updated.content).toBe('Report content here');
    });
  });

  // ── Test 3 ──────────────────────────────────────────────
  describe('findOne()', () => {
    it('throws NotFoundException for a non-existent id', () => {
      expect(() => service.findOne('non-existent-id')).toThrow(NotFoundException);
    });
  });
});