import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { FilesResolver } from './files.resolver';
import { FilesController } from './files.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module'; // 1. Import UsersModule

@Module({
  imports: [
    PrismaModule, 
    UsersModule
  ],
  providers: [FilesService, FilesResolver],
  controllers: [FilesController],
})
export class FilesModule {}
