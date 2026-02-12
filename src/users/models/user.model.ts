import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Role } from '../../common/enums/role.enum';
import { Permission } from '../../files/models/permission.model';
import { ActivityLog } from '../../common/models/activity-log.model';

@ObjectType()
export class User 
{
  @Field(() => ID)
  id: string;

  @Field()
  email: string;

  @Field(() => Role)
  role: Role;

  @Field()
  firebaseId: string;

  @Field(() => [Permission], { nullable: 'items' })
  permissions?: Permission[];

  @Field(() => [ActivityLog], { nullable: 'items' })
  activityLogs?: ActivityLog[];
}
