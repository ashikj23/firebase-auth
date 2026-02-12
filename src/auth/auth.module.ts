import { Module, Global } from '@nestjs/common';
import { AuthService } from './auth.service';
import { FirebaseGuard } from './guards/firebase.guard';
import { RolesGuard } from './guards/roles.guard';

@Global()
@Module({
  providers: [AuthService, FirebaseGuard, RolesGuard],
  exports: [AuthService, FirebaseGuard, RolesGuard],
})
export class AuthModule {}
