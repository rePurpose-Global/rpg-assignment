import { PubSub } from 'graphql-subscriptions';

export const PUB_SUB = Symbol('PUB_SUB');

export type AppPubSub = PubSub<Record<string, unknown>>;

export const pubSubProvider = {
  provide: PUB_SUB,
  useFactory: () => new PubSub<Record<string, unknown>>(),
};
