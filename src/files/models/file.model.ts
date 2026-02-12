import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Permission } from './permission.model'; // Import Permission model

@ObjectType()
export class File {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  url: string;

  @Field()
  createdAt: Date;

  // Add this field to allow querying permissions on a file
  @Field(() => [Permission], { nullable: 'items' })
  permissions?: Permission[];
}
