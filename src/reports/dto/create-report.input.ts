import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNotEmpty } from 'class-validator';

@InputType()
export class CreateReportInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  topic!: string;
}