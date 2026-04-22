import type { PostModel } from './models/post.model';

export const POST_PUBLISHED_TRIGGER = 'postPublished';

export interface PostPublishedEventPayload {
  postPublished: PostModel;
}
