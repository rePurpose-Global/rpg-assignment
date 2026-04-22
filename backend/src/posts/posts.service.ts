import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { publicUserSelect } from '../auth/auth.select';
import { PrismaService } from '../prisma/prisma.service';
import { PUB_SUB, type AppPubSub } from '../realtime/pubsub.provider';
import { CreatePostInput } from './dto/create-post.input';
import { PostModel } from './models/post.model';
import {
  POST_PUBLISHED_TRIGGER,
  type PostPublishedEventPayload,
} from './posts.events';

export const MAX_POST_BODY_LENGTH = 2000;

const postWithAuthorInclude = {
  author: {
    select: publicUserSelect,
  },
} satisfies Prisma.PostInclude;

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PUB_SUB) private readonly pubSub: AppPubSub,
  ) {}

  async listPosts(): Promise<PostModel[]> {
    return this.prisma.post.findMany({
      include: postWithAuthorInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async createPost(authorId: string, input: CreatePostInput): Promise<PostModel> {
    const body = this.normalizeBody(input.body);
    this.assertValidBody(body);

    const createdPost = await this.prisma.post.create({
      data: {
        body,
        author: {
          connect: {
            id: authorId,
          },
        },
      },
      include: postWithAuthorInclude,
    });

    await this.pubSub.publish(POST_PUBLISHED_TRIGGER, {
      postPublished: createdPost,
    });

    return createdPost;
  }

  subscribeToPublishedPosts() {
    return this.pubSub.asyncIterableIterator<PostPublishedEventPayload>(
      POST_PUBLISHED_TRIGGER,
    );
  }

  private normalizeBody(body: string): string {
    return body.trim();
  }

  private assertValidBody(body: string) {
    if (!body) {
      throw new BadRequestException('Post body cannot be empty.');
    }

    if (body.length > MAX_POST_BODY_LENGTH) {
      throw new BadRequestException(
        `Post body must be ${MAX_POST_BODY_LENGTH} characters or fewer.`,
      );
    }
  }
}
