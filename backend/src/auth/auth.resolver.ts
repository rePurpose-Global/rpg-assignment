import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';

@Resolver()
export class AuthResolver {
  constructor(private auth: AuthService) {}

  @Mutation(() => String)
  async register(@Args('input') input: RegisterInput) {
    const user = await this.auth.register(input.username, input.password);
    const token = await this.auth.login(user);
    return token.accessToken;
  }

  @Mutation(() => String)
  async login(@Args('input') input: LoginInput) {
    const user = await this.auth.validateUser(input.username, input.password);
    if (!user) throw new Error('Invalid credentials');
    const token = await this.auth.login(user);
    return token.accessToken;
  }
}
