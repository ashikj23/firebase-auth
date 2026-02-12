import { Injectable } from '@nestjs/common';
import { firebaseAdmin } from './firebase-admin';

@Injectable()
export class AuthService {
  async setAdminRole(uid: string) {
    return await firebaseAdmin.auth().setCustomUserClaims(uid, { role: 'ADMIN' });
  }

  async setUserRole(uid: string) {
    return await firebaseAdmin.auth().setCustomUserClaims(uid, { role: 'USER' });
  }
}
