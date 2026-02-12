import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateFileInput {
  @Field()
  name: string;

  @Field()
  path: string; // Changed from url to path
}
