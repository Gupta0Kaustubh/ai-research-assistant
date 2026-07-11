import { registerEnumType } from '@nestjs/graphql';

export enum ReportStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

registerEnumType(ReportStatus, {
  name: 'ReportStatus',
});