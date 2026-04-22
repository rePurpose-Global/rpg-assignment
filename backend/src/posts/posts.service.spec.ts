import { BadRequestException } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PrismaService } from '../prisma/prisma.service';
import type { AppPubSub } from '../realtime/pubsub.provider';

describe('PostsService', () => {
  const prisma = {
    post: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  } as unknown as PrismaService;

  const pubSub = {
    publish: jest.fn(),
    asyncIterableIterator: jest.fn(),
  } as unknown as AppPubSub;

  const service = new PostsService(prisma, pubSub);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists posts newest first with author data', async () => {
    prisma.post.findMany = jest.fn().mockResolvedValue([
      {
        id: 'post_1',
        body: 'Newest post',
        createdAt: new Date('2026-04-22T01:00:00.000Z'),
        author: {
          id: 'user_1',
          email: 'scribe@rpg.blog',
          createdAt: new Date('2026-04-21T00:00:00.000Z'),
        },
      },
    ]);

    const result = await service.listPosts();

    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: {
          createdAt: 'desc',
        },
      }),
    );
    expect(result).toHaveLength(1);
  });

  it('creates a post with a trimmed body and linked author', async () => {
    prisma.post.create = jest.fn().mockResolvedValue({
      id: 'post_1',
      body: 'Ready for review',
      createdAt: new Date('2026-04-22T01:00:00.000Z'),
      author: {
        id: 'user_1',
        email: 'scribe@rpg.blog',
        createdAt: new Date('2026-04-21T00:00:00.000Z'),
      },
    });

    const result = await service.createPost('user_1', {
      body: '   Ready for review   ',
    });

    expect(prisma.post.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          body: 'Ready for review',
          author: {
            connect: {
              id: 'user_1',
            },
          },
        },
      }),
    );
    expect(pubSub.publish).toHaveBeenCalledWith('postPublished', {
      postPublished: result,
    });
    expect(result.body).toBe('Ready for review');
  });

  it('rejects an empty post body', async () => {
    await expect(
      service.createPost('user_1', {
        body: '   ',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an oversized post body', async () => {
    await expect(
      service.createPost('user_1', {
        body: 'a'.repeat(2001),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
