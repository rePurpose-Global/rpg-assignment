import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './post.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private repo: Repository<Post>,
    private users: UsersService,
  ) {}

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async create(authorId: string, content: string) {
    const author = await this.users.findById(authorId);
    if (!author) throw new Error('Author not found');
    // cast to any to satisfy TypeORM DeepPartial typing when relation types mismatch
    const p = this.repo.create({ content, author: author as any });
    return this.repo.save(p);
  }
}
