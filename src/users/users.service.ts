import { Injectable } from '@nestjs/common';

export interface User {
  id: string;
  name: string;
  email: string;
}

@Injectable()
export class UsersService {
  private users: User[] = [
    { id: 'user-1', name: 'Alice', email: 'alice@example.com' },
    { id: 'user-2', name: 'Bob', email: 'bob@example.com' },
  ];

  async findById(id: string): Promise<User | undefined> {
    console.log(`[UsersService] findById called for: ${id}`);
    // Simulate async DB call
    return new Promise((resolve) =>
      setTimeout(() => resolve(this.users.find((u) => u.id === id)), 10),
    );
  }
}