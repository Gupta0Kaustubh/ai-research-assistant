import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { UsersService, User } from './users.service';

@Injectable({ scope: Scope.REQUEST })
export class UserLoader {
  constructor(private readonly usersService: UsersService) {}

  readonly batchUsers = new DataLoader<string, User | undefined>(
    async (userIds: readonly string[]) => {
      console.log(`[UserLoader] Batching ${userIds.length} user(s):`, userIds);

      const users = await Promise.all(
        userIds.map((id) => this.usersService.findById(id)),
      );

      return users;
    },
  );
}