import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async register(username: string, password: string) {
    const existing = await this.users.findByUsername(username);
    if (existing) throw new Error('Username taken');
    const user = await this.users.create(username, password);
    return user;
  }

  async validateUser(username: string, password: string) {
    const user = await this.users.findByUsername(username);
    if (!user) return null;
    const valid = await this.users.validatePassword(user, password);
    if (!valid) return null;
    return user;
  }

  async login(user: any) {
    const accessToken = this.jwt.sign({ sub: user.id });
    return { accessToken, user };
  }
}
