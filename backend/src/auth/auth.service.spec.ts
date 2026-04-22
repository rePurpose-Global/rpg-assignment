import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  const prisma = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  } as unknown as PrismaService;

  const jwtService = {
    signAsync: jest.fn(),
  } as unknown as JwtService;

  const configService = {
    get: jest.fn().mockReturnValue('test-secret'),
    getOrThrow: jest.fn().mockReturnValue('test-secret'),
  } as unknown as ConfigService;

  const service = new AuthService(configService, jwtService, prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers a new account and returns a signed payload', async () => {
    prisma.user.create = jest.fn().mockResolvedValue({
      id: 'user_1',
      email: 'wizard@rpg.blog',
      createdAt: new Date('2026-04-21T00:00:00.000Z'),
    });
    jwtService.signAsync = jest.fn().mockResolvedValue('signed-token');

    const result = await service.register({
      email: 'Wizard@RPG.blog',
      password: 'very-secure-password',
    });

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'wizard@rpg.blog',
          passwordHash: expect.any(String),
        }),
      }),
    );

    const passwordHash = prisma.user.create.mock.calls[0][0].data.passwordHash as string;
    expect(await bcrypt.compare('very-secure-password', passwordHash)).toBe(true);
    expect(result).toEqual({
      token: 'signed-token',
      user: {
        id: 'user_1',
        email: 'wizard@rpg.blog',
        createdAt: new Date('2026-04-21T00:00:00.000Z'),
      },
    });
  });

  it('rejects duplicate email registration', async () => {
    prisma.user.create = jest.fn().mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('duplicate', {
        code: 'P2002',
        clientVersion: '7.7.0',
      }),
    );

    await expect(
      service.register({
        email: 'wizard@rpg.blog',
        password: 'very-secure-password',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('logs in an existing user with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('very-secure-password', 10);

    prisma.user.findUnique = jest.fn().mockResolvedValue({
      id: 'user_1',
      email: 'wizard@rpg.blog',
      passwordHash,
      createdAt: new Date('2026-04-21T00:00:00.000Z'),
    });
    jwtService.signAsync = jest.fn().mockResolvedValue('signed-token');

    const result = await service.login({
      email: 'wizard@rpg.blog',
      password: 'very-secure-password',
    });

    expect(result.token).toBe('signed-token');
    expect(result.user.email).toBe('wizard@rpg.blog');
  });

  it('rejects invalid credentials during login', async () => {
    const passwordHash = await bcrypt.hash('very-secure-password', 10);

    prisma.user.findUnique = jest.fn().mockResolvedValue({
      id: 'user_1',
      email: 'wizard@rpg.blog',
      passwordHash,
      createdAt: new Date('2026-04-21T00:00:00.000Z'),
    });

    await expect(
      service.login({
        email: 'wizard@rpg.blog',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('loads the current authenticated user', async () => {
    prisma.user.findUnique = jest.fn().mockResolvedValue({
      id: 'user_1',
      email: 'wizard@rpg.blog',
      createdAt: new Date('2026-04-21T00:00:00.000Z'),
    });

    await expect(service.me('user_1')).resolves.toEqual({
      id: 'user_1',
      email: 'wizard@rpg.blog',
      createdAt: new Date('2026-04-21T00:00:00.000Z'),
    });
  });
});
