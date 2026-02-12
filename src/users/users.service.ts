import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '../common/enums/role.enum';
import { firebaseAdmin } from '../auth/firebase-admin'; // Fixed path to relative
import axios from 'axios';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // 1. Sync Firebase User to Postgres
  async findOrCreateUser(firebaseId: string, email: string) {
    if (!firebaseId) {
      throw new Error('firebaseId is required');
    }

    let user = await this.prisma.user.findUnique({
      where: { firebaseId },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          firebaseId,
          email,
          role: Role.USER,
        },
      });
    }
    return user;
  }
  // 2. Register User in Firebase and Postgres
  async register(email: string, password: string) {
    try {
      const firebaseUser = await firebaseAdmin.auth().createUser({
        email,
        password,
      });

      return await this.prisma.user.create({
        data: {
          firebaseId: firebaseUser.uid,
          email: firebaseUser.email!,
          role: Role.USER,
        },
      });
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  // 3. Find user for Guards/Resolvers
  async findByFirebaseId(firebaseId: string) {
     if (!firebaseId) return null;

  return this.prisma.user.findUnique({ 
    where: { firebaseId } 
  });

  }

  // 4. Login via Google Identity Toolkit
async login(email: string, password: string) {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  // Ensure the URL is exactly as below
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`;

  try {
    const response = await axios.post(url, {
      email,
      password,
      returnSecureToken: true,
    });

    return response.data.idToken;
  } catch (error: any) {
    // IMPROVED LOGGING:
    if (error.response) {
      // The request was made and the server responded with a status code
      console.error('❌ Google API Error:', error.response.data?.error?.message || error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('❌ Network Error: No response from Google. Check your internet connection.');
     // console.log(url);
      
    } else {
      // Something happened in setting up the request
      console.error('❌ Request Setup Error:', error.message);
    }
    
    throw new UnauthorizedException('Invalid email or password');
  }
}
 async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  // 2. User Discovery: List all users for selection in sharing
  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { email: 'asc' },
    });
  }

  // 3. User Activity & Relations: Get user with their files and logs
  async getUserWithRelations(firebaseId: string) {
  return this.prisma.user.findUnique({
    where: { firebaseId },
    include: {
      permissions: {
        include: { file: true }
      },
      activityLogs: true
    }
  });
}
  
}
