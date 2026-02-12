import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { NotFoundException, UseGuards } from '@nestjs/common';
import { FilesService } from './files.service';
import { File } from './models/file.model';
import { ActivityLog } from '../common/models/activity-log.model';
import { AccessLevel } from '../common/enums/access-level.enum';
import { FirebaseGuard } from '../auth/guards/firebase.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { VaultStats } from './models/vault-stats.model';

@Resolver(() => File)
export class FilesResolver {
  constructor(
    private filesService: FilesService,
    private usersService: UsersService,
    private prisma: PrismaService,
  ) {}

  // 1. Get Single File (Permission Checked)
  @Query(() => File)
  @UseGuards(FirebaseGuard)
  async getFile(@Args('id') id: string, @CurrentUser() user: any) {
     const idToSearch = user.firebaseId || user.uid; 
  
  const dbUser = await this.usersService.findByFirebaseId(idToSearch);
  
  if (!dbUser) {
    throw new NotFoundException('User not found in local database.');
  }
  
  return this.filesService.findOne(id, dbUser.id);
}

  // 2. Grant Permission by EMAIL (Admin Only)
  @Mutation(() => Boolean)
  @Roles('ADMIN')
  @UseGuards(FirebaseGuard, RolesGuard)
  async grantPermission(
    @Args('fileId') fileId: string,
    @Args('email') email: string, 
    @Args('level', { type: () => AccessLevel }) level: AccessLevel,
    @CurrentUser() admin: any,
  ) {
    const adminId = admin.firebaseId || admin.uid;
    return this.filesService.grantPermissionByEmail(fileId, email, level, adminId);
  }

  // 3. Revoke Permission by EMAIL (Admin Only)
  @Mutation(() => Boolean)
  @Roles('ADMIN')
  @UseGuards(FirebaseGuard, RolesGuard)
  async revokePermission(
    @Args('fileId') fileId: string,
    @Args('email') email: string,
    @CurrentUser() admin: any,
  ) {
    const adminId = admin.firebaseId || admin.uid;
    return this.filesService.revokePermissionByEmail(fileId, email, adminId);
  }

  // 4. Update File Metadata (Requires WRITE or ADMIN)
  @Mutation(() => File)
  @UseGuards(FirebaseGuard)
  async updateFile(
    @Args('fileId') fileId: string,
    @Args('newName') newName: string,
    @CurrentUser() user: any,
  ) {
    const dbUser = await this.usersService.findByFirebaseId(user.uid);
    if (!dbUser) throw new NotFoundException('User not synced.');
    return this.filesService.updateFile(fileId, dbUser.id, newName, user.role);
  }

  // 5. Get Audit Logs (Admin Only)
  @Query(() => [ActivityLog])
  @Roles('ADMIN')
  @UseGuards(FirebaseGuard, RolesGuard)
  async getActivityLogs() {
    return this.prisma.activityLog.findMany({
      include: { user: true, file: true },
      orderBy: { createdAt: 'desc' },
    });
  }
  @Query(() => [File])
@UseGuards(FirebaseGuard)
async getMyAccessibleFiles(@Context() context: any) {
  const user = context.req.user;
   return this.filesService.findFilesForUser(user.uid);
}
@Mutation(() => Boolean)
  async deleteFile(@Args('fileId') fileId: string): Promise<boolean> {
    return this.filesService.deleteFilePermanently(fileId);
  }

  @Query(() => VaultStats)
async getVaultStats(): Promise<VaultStats> {
  return this.filesService.getGlobalStats();
}
}
