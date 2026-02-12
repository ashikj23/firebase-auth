import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { AccessLevel } from '../common/enums/access-level.enum';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFileInput } from './dto/create-file.input';
@Injectable()
export class FilesService {
  constructor(private prisma: PrismaService) {}


  async create(input: CreateFileInput, adminFirebaseId: string) {
    const admin = await this.prisma.user.findUnique({ where: { firebaseId: adminFirebaseId } });
    if (!admin) throw new NotFoundException('Admin user not found');

    const file = await this.prisma.file.create({
      data: {
        name: input.name,
        path: input.path,
        url: `http://localhost:3000/${input.path}`,
      },
    });

    await this.prisma.activityLog.create({
      data: {
        action: 'FILE_UPLOAD',
        details: `Uploaded: ${input.name}`,
        userId: admin.id,
        fileId: file.id,
      },
    });
    return file;
  }

  async grantPermissionByEmail(fileId: string, email: string, level: AccessLevel, adminFirebaseId: string) {
    const targetUser = await this.prisma.user.findUnique({ where: { email } });
    if (!targetUser) throw new NotFoundException(`User ${email} not found.`);

    const admin = await this.prisma.user.findUnique({ where: { firebaseId: adminFirebaseId } });

    const permission = await this.prisma.permission.upsert({
      where: { userId_fileId: { userId: targetUser.id, fileId } },
      update: { accessLevel: level },
      create: { userId: targetUser.id, fileId, accessLevel: level },
    });

    await this.prisma.activityLog.create({
      data: {
        action: 'GRANT_PERMISSION',
        details: `Granted ${level} to ${email}`,
        userId: admin!.id,
        fileId,
      },
    });
    return true;
  }
  async revokePermissionByEmail(fileId: string, email: string, adminFirebaseId: string) {
    const targetUser = await this.prisma.user.findUnique({ where: { email } });
    if (!targetUser) throw new NotFoundException(`User ${email} not found.`);

    const admin = await this.prisma.user.findUnique({ where: { firebaseId: adminFirebaseId } });

    await this.prisma.permission.delete({
      where: { userId_fileId: { userId: targetUser.id, fileId } },
    });

    await this.prisma.activityLog.create({
      data: {
        action: 'REVOKE_PERMISSION',
        details: `Revoked access for ${email}`,
        userId: admin!.id,
        fileId,
      },
    });
    return true;
  }
   async updateFile(fileId: string, userId: string, newName: string, role: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { userId_fileId: { userId, fileId } },
    });
    if (role !== 'ADMIN' && (!permission || permission.accessLevel !== AccessLevel.WRITE)) {
      throw new ForbiddenException('Write access required');
    }
    return this.prisma.file.update({ where: { id: fileId }, data: { name: newName } });
  }

  async findOne(fileId: string, userId: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { userId_fileId: { userId, fileId } },
    });
    if (!permission) throw new ForbiddenException('No access to this file');
    return this.prisma.file.findUnique({ where: { id: fileId } });
  }
  async findFilesForUser(firebaseId: string) {
  const user = await this.prisma.user.findUnique({ 
    where: { firebaseId } 
  });

  if (!user) {
    throw new Error('User not found in database');
  }

  return this.prisma.file.findMany({
    where: {
      permissions: {
        some: {
          userId: user.id, 
        },
      },
    },
    include: {
      permissions: true,
    },
  });
}

  async deleteFilePermanently(fileId: string): Promise<boolean> {
    const fileRecord = await this.prisma.file.findUnique({ where: { id: fileId } });
    if (!fileRecord) throw new NotFoundException('File not found');

    try {
     if (fs.existsSync(fileRecord.path)) {
        fs.unlinkSync(fileRecord.path);
      }
      await this.prisma.file.delete({ where: { id: fileId } });
      return true;
    } catch (error) {
      return false;
    }
  }

  async getGlobalStats() {
    const [fileCount, userCount, files] = await Promise.all([
      this.prisma.file.count(),
      this.prisma.user.count(),
      this.prisma.file.findMany({ select: { path: true } })
    ]);

    let totalBytes = 0;
    files.forEach(file => {
      if (fs.existsSync(file.path)) {
        totalBytes += fs.statSync(file.path).size;
      }
    });

    return {
      totalFiles: fileCount,
      totalUsers: userCount,
      storageUsed: parseFloat((totalBytes / (1024 * 1024)).toFixed(2)), // MB
    };
  }
}
