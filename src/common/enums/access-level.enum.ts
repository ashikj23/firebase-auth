import { registerEnumType } from '@nestjs/graphql';

export enum AccessLevel {
  READ = 'READ',
  WRITE = 'WRITE',
}

registerEnumType(AccessLevel, {
  name: 'AccessLevel', // This is the name used in your GraphQL schema
  description: 'The level of access a user has to a specific file',
});
