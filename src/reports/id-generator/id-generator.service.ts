import { Injectable } from '@nestjs/common';

@Injectable()
export class IdGeneratorService {
    generate(): string {
        return crypto.randomUUID();
    }
}
