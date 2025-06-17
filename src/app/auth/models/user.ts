import { Role } from './role';

export class User {
  id: number;
  email: string;
  password: string;
  userName: string;
  name: string;
  avatar: string;
  role: Role;
  token?: string;
}
