import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const contextType = context.getType<'http' | 'graphql'>();

    let userId: string | undefined;

    if (contextType === 'graphql') {
      const gqlContext = GqlExecutionContext.create(context);
      const req = gqlContext.getContext().req;
      userId = req.headers['x-user-id'];
    } else {
      const req = context.switchToHttp().getRequest();
      userId = req.headers['x-user-id'];
    }

    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header — request must come through the gateway');
    }

    return true;
  }
}