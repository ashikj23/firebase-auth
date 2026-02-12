import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class VaultStats {
  @Field(() => Int)
  totalFiles: number;

  @Field(() => Int)
  totalUsers: number;

  @Field(() => Float)
  storageUsed: number; // Calculated from physical disk
}
