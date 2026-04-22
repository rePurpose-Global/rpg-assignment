import type { IncomingHttpHeaders } from 'http';
import type { GraphQLContext, RequestWithUser } from './auth.types';

interface GraphQLContextFactoryInput {
  req?: RequestWithUser;
  extra?: {
    request?: {
      headers?: IncomingHttpHeaders;
    };
  };
  connectionParams?: Readonly<Record<string, unknown>>;
}

export function createGraphQLContext(
  input: GraphQLContextFactoryInput,
): GraphQLContext {
  if (input.req) {
    return {
      req: input.req,
      connectionParams: input.connectionParams,
    };
  }

  const headers = {
    ...(input.extra?.request?.headers ?? {}),
  };

  const authorization = getAuthorizationHeader(input.connectionParams);

  if (authorization) {
    headers.authorization = authorization;
  }

  return {
    req: {
      headers,
    } as RequestWithUser,
    connectionParams: input.connectionParams,
  };
}

function getAuthorizationHeader(
  connectionParams?: Readonly<Record<string, unknown>>,
): string | undefined {
  const candidate =
    connectionParams?.authorization ?? connectionParams?.Authorization;

  if (typeof candidate !== 'string') {
    return undefined;
  }

  const value = candidate.trim();

  return value.length > 0 ? value : undefined;
}
