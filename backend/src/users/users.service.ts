import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findAll() {
    return this.repo.find();
  }

  findById(id: string) {
    // use findOneBy to avoid some FindOptions typing issues
    return this.repo.findOneBy({ id } as any);
  }

  findByUsername(username: string) {
    return this.repo.findOneBy({ username });
  }

  async create(username: string, password: string) {
    const hash = await bcrypt.hash(password, 10);
    const user = this.repo.create({ username, password: hash });
    return this.repo.save(user);
  }

  async validatePassword(user: User, password: string) {
    return bcrypt.compare(password, user.password);
  }
}
