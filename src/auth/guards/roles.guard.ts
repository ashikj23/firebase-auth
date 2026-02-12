import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) return true;

    // FIX: Handle both GraphQL and REST (Postman)
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext().req || context.switchToHttp().getRequest();
    const user = req.user;

    console.log('--- Roles Guard Check ---');
    console.log('User Email:', user?.email);
    console.log('Role in DB:', user?.role);
    console.log('Required:', requiredRoles);

    const hasRole = user && requiredRoles.includes(user.role);
    
    if (!hasRole) {
      console.log('❌ Access Denied');
      return false; 
    }
    
    console.log('✅ Access Granted');
    return true;
  }
}
