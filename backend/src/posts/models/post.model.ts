import { Field, ID, ObjectType } from '@nestjs/graphql';
import { UserModel } from '../../auth/models/user.model';

@ObjectType()
export class PostModel {
  @Field(() => ID)
  id!: string;

  @Field()
  body!: string;

  @Field()
  createdAt!: Date;

  @Field(() => UserModel)
  author!: UserModel;
}
