import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserLoader } from './user.loader';

@Module({
  providers: [UsersService, UserLoader],
  exports: [UsersService, UserLoader],
})
export class UsersModule {}