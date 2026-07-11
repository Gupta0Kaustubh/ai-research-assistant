import { Resolver, Query, Mutation, Args, ID, ResolveField, Parent, Int } from '@nestjs/graphql';
import { UseGuards, UseInterceptors, UseFilters } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { Report, ReportStatus } from './entities/report.entity';
import { CreateReportInput } from './dto/create-report.input';
import { ReportConnection } from './dto/report-connection.type';
import { ApiKeyGuard } from './guards/api-key.guard';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { GqlHttpExceptionFilter } from '../common/filters/gql-exception.filter';
import { UsersService } from '../users/users.service';
import { UserLoader } from '../users/user.loader';
import { UserType } from '../users/user.type';
import { encodeCursor, decodeCursor } from './utils/cursor.util';
import { AgentClientService } from '../agent/agent-client.service';
import { AuthGuard } from './guards/auth.guard';

@Resolver(() => Report)
@UseGuards(AuthGuard)
@UseInterceptors(LoggingInterceptor)
@UseFilters(GqlHttpExceptionFilter)
export class ReportsResolver {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly usersService: UsersService,
    private readonly userLoader: UserLoader,
    private readonly agentClientService: AgentClientService,
  ) {}

  @Query(() => ReportConnection)
  reportsPaginated(
    @Args('first', { type: () => Int, nullable: true, defaultValue: 5 }) first: number,
    @Args('after', { type: () => String, nullable: true }) after?: string,
  ): ReportConnection {
    const allReports = this.reportsService.findAll();

    // Find the start index — if 'after' cursor is given, start after that item
    let startIndex = 0;
    if (after) {
      const afterId = decodeCursor(after);
      const cursorIndex = allReports.findIndex((r) => r.id === afterId);
      startIndex = cursorIndex === -1 ? 0 : cursorIndex + 1;
    }

    // Slice the requested page
    const pageReports = allReports.slice(startIndex, startIndex + first);

    // Build edges — each item gets a cursor based on its id
    const edges = pageReports.map((report) => ({
      cursor: encodeCursor(report.id),
      node: report,
    }));

    // hasNextPage: are there more items after this page?
    const hasNextPage = startIndex + first < allReports.length;
    const endCursor = edges.length > 0 ? edges[edges.length - 1].cursor : undefined;

    return {
      edges,
      pageInfo: {
        hasNextPage,
        endCursor,
      },
    };
  }

  @Query(() => [Report])
  reports(): Report[] {
    return this.reportsService.findAll();
  }

  @Query(() => Report)
  report(@Args('id', { type: () => ID }) id: string): Report {
    return this.reportsService.findOne(id);
  }

  @Mutation(() => Report)
  async createReport(@Args('input') input: CreateReportInput): Promise<Report> {
    const report = this.reportsService.create(input.topic);

    // Fire-and-forget — emit to Redis, don't await
    // createReport returns IMMEDIATELY with status: PENDING
    this.agentClientService.triggerResearch(report.id, report.topic);

    return report;
  }

  @Mutation(() => Report)
  updateReportStatus(
    @Args('id', { type: () => ID }) id: string,
    @Args('status', { type: () => ReportStatus }) status: ReportStatus,
  ): Report {
    return this.reportsService.updateStatus(id, status);
  }

  @ResolveField('owner', () => UserType, { nullable: true })
  async resolveOwner(@Parent() report: Report) {
    return this.userLoader.batchUsers.load(report.createdBy);
  }
}