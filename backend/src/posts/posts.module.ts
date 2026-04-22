import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PostsResolver } from './posts.resolver';
import { PostsService } from './posts.service';

@Module({
  imports: [AuthModule],
  providers: [PostsResolver, PostsService],
})
export class PostsModule {}
