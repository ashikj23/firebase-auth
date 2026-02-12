import { Role } from '../enums/role.enum';

export interface DecodedUser {
  uid: string;
  email: string;
  role?: Role; // Comes from Firebase Custom Claims
  [key: string]: any;
}

export interface GqlContext {
  req: Request & { user?: DecodedUser };
}
