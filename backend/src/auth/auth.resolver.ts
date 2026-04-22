import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { LoginInput } from './dto/login.input';
import { RegisterInput } from './dto/register.input';
import { AuthPayloadModel } from './models/auth-payload.model';
import { UserModel } from './models/user.model';
import type { AuthenticatedRequestUser } from './auth.types';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayloadModel)
  register(@Args('input') input: RegisterInput) {
    return this.authService.register(input);
  }

  @Mutation(() => AuthPayloadModel)
  login(@Args('input') input: LoginInput) {
    return this.authService.login(input);
  }

  @UseGuards(AuthGuard)
  @Query(() => UserModel)
  me(@CurrentUser() user: AuthenticatedRequestUser | null) {
    if (!user) {
      throw new UnauthorizedException('Authenticated user context is missing.');
    }

    return this.authService.me(user.id);
  }
}
