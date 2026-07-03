import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const contextType = context.getType<'http' | 'graphql'>();

    let headers: Record<string, string | undefined>;

    if (contextType === 'graphql') {
      const gqlContext = GqlExecutionContext.create(context);
      const request = gqlContext.getContext().req;
      headers = request.headers;
    } else {
      const request = context.switchToHttp().getRequest();
      headers = request.headers;
    }

    const apiKey = headers['x-api-key'];
    if (!apiKey || apiKey !== 'secret123') {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    return true;
  }
}