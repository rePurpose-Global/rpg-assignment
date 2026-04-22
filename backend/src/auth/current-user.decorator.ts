import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { AuthenticatedRequestUser, GraphQLContext } from './auth.types';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedRequestUser | null => {
    const gqlContext = GqlExecutionContext.create(context);
    const { req } = gqlContext.getContext<GraphQLContext>();

    return req.user ?? null;
  },
);
