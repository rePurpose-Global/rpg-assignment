import type { Request } from 'express';

export interface JwtPayload {
  sub: string;
  email: string;
}

export interface AuthenticatedRequestUser {
  id: string;
  email: string;
}

export interface RequestWithUser extends Request {
  user?: AuthenticatedRequestUser;
}

export interface GraphQLContext {
  req: RequestWithUser;
  connectionParams?: Readonly<Record<string, unknown>>;
}
