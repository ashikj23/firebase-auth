import { Resolver, Query, Args, Mutation, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './models/user.model';
import { FirebaseGuard } from '../auth/guards/firebase.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RegisterInput } from './dto/register.input';

@Resolver(() => User)
export class UsersResolver {
  constructor(private usersService: UsersService) {}

   @Mutation(() => User)
  async register(@Args('input') input: RegisterInput) {
    return this.usersService.register(input.email, input.password);
  }
  @Mutation(() => String) // Returns the JWT Token as a string
async login(@Args('input') input: RegisterInput) {
  return this.usersService.login(input.email, input.password);
}
 @Query(() => User)
  @UseGuards(FirebaseGuard)
  async me(@Context() context: any) {
    const user = context.req.user;
    
    // Firebase uses 'uid', Prisma uses 'firebaseId'
    return this.usersService.findOrCreateUser(user.uid, user.email);
  }
  // Query to find a user by email to prepare for 'grantPermission'
@Query(() => User, { nullable: true })
@UseGuards(FirebaseGuard)
async findUserByEmail(@Args('email') email: string) {
  return this.usersService.findByEmail(email);
}

// Query to list all users (Admin Only)
@Query(() => [User])
@UseGuards(FirebaseGuard) // Wrap with RolesGuard(Role.ADMIN) later
async getAllUsers() {
  return this.usersService.findAll();
}
@Query(() => User)
@UseGuards(FirebaseGuard)
async getMyProfileWithFiles(@Context() context: any) {
  const firebaseUser = context.req.user;
  // This service method should include { files: true, permissions: true }
  return this.usersService.getUserWithRelations(firebaseUser.uid);
}

}
