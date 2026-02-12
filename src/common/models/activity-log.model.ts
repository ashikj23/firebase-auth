import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class ActivityLog {
  @Field(() => ID)
  id: string;

  @Field()
  action: string;

  @Field({ nullable: true })
  details?: string;

  @Field()
  createdAt: Date;
}
