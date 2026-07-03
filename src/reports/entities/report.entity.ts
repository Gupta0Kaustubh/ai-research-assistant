import { ObjectType, Field, ID } from '@nestjs/graphql';
import { ReportStatus } from './report-status.enum';

export { ReportStatus };

@ObjectType()
export class Report {
  @Field(() => ID)
  id!: string;

  @Field()
  topic!: string;

  @Field(() => ReportStatus)
  status!: ReportStatus;

  @Field({ nullable: true })
  content?: string;

  @Field()
  createdAt!: Date;

  @Field()
  createdBy!: string;
}