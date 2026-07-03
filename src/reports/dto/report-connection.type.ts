import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Report } from '../entities/report.entity';

@ObjectType()
export class ReportEdge {
  @Field()
  cursor!: string;

  @Field(() => Report)
  node!: Report;
}

@ObjectType()
export class PageInfo {
  @Field()
  hasNextPage!: boolean;

  @Field({ nullable: true })
  endCursor?: string;
}

@ObjectType()
export class ReportConnection {
  @Field(() => [ReportEdge])
  edges!: ReportEdge[];

  @Field(() => PageInfo)
  pageInfo!: PageInfo;
}