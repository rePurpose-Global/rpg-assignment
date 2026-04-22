import { Args, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';
import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import type {
  AuthenticatedRequestUser,
  GraphQLContext,
} from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreatePostInput } from './dto/create-post.input';
import { PostModel } from './models/post.model';
import { type PostPublishedEventPayload } from './posts.events';
import { PostsService } from './posts.service';

@Resolver(() => PostModel)
export class PostsResolver {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(AuthGuard)
  @Query(() => [PostModel])
  posts() {
    return this.postsService.listPosts();
  }

  @UseGuards(AuthGuard)
  @Mutation(() => PostModel)
  createPost(
    @Args('input') input: CreatePostInput,
    @CurrentUser() user: AuthenticatedRequestUser | null,
  ) {
    if (!user) {
      throw new UnauthorizedException('Authenticated user context is missing.');
    }

    return this.postsService.createPost(user.id, input);
  }

  @UseGuards(AuthGuard)
  @Subscription(() => PostModel, {
    filter: (
      payload: PostPublishedEventPayload,
      _variables: unknown,
      context: GraphQLContext,
    ) => {
      return Boolean(
        context.req.user &&
          payload.postPublished.author.id !== context.req.user.id,
      );
    },
    resolve: (payload: PostPublishedEventPayload) => payload.postPublished,
  })
  postPublished() {
    return this.postsService.subscribeToPublishedPosts();
  }
}
