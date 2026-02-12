import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersResolver } from './users.resolver';
import { PrismaModule } from '../prisma/prisma.module'; // Import the module

@Module({
  imports: [PrismaModule], // Add PrismaModule here
  providers: [UsersService, UsersResolver],
  exports: [UsersService], 
})
export class UsersModule {}
