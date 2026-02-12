import { ObjectType, Field, ID } from '@nestjs/graphql';
import { AccessLevel } from '../../common/enums/access-level.enum';
import { File } from './file.model';

@ObjectType()
export class Permission {
  @Field(() => ID)
  id: string;

  @Field()
  userId: string;

  @Field()
  fileId: string;

  @Field(() => AccessLevel)
  accessLevel: AccessLevel;

  @Field(() => File, { nullable: true })
  file?: File;
}
