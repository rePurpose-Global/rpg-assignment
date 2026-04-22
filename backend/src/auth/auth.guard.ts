import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { GraphQLContext, JwtPayload } from './auth.types';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gqlContext = GqlExecutionContext.create(context);
    const { req } = gqlContext.getContext<GraphQLContext>();
    const token = this.extractBearerToken(req.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Authentication is required.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret:
          this.configService.get<string>('JWT_SECRET') ??
          'development-only-secret-for-local-auth',
      });

      req.user = {
        id: payload.sub,
        email: payload.email,
      };

      return true;
    } catch {
      throw new UnauthorizedException('The supplied token is invalid or expired.');
    }
  }

  private extractBearerToken(authorizationHeader?: string | string[]): string | null {
    if (!authorizationHeader || Array.isArray(authorizationHeader)) {
      return null;
    }

    const [scheme, token] = authorizationHeader.trim().split(/\s+/);

    if (!scheme && !token) {
      return null;
    }

    if (scheme !== 'Bearer' || !token) {
      throw new BadRequestException('Authorization header must use the Bearer scheme.');
    }

    return token;
  }
}
