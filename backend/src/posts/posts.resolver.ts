import { Args, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';
import { PostsService } from './posts.service';
import { Post } from './post.entity';
import { PubSub } from 'graphql-subscriptions';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';

const pubSub = new PubSub();

@Resolver(() => Post)
export class PostsResolver {
  constructor(private postsService: PostsService) {}

  @Query(() => [Post])
  posts() {
    return this.postsService.findAll();
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => Post)
  async createPost(@CurrentUser() user: User, @Args('content') content: string) {
    const post = await this.postsService.create(user.id, content);
    await pubSub.publish('postAdded', { postAdded: post });
    return post;
  }

  @Subscription(() => Post, {
    resolve(value: any) {
      return value.postAdded;
    },
  })
  postAdded() {
    return pubSub.asyncIterator('postAdded');
  }
}
