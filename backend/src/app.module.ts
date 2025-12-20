import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PostsModule } from './posts/posts.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity';
import { Post } from './posts/post.entity';
import { AppResolver } from './app.resolver';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'data.sqlite',
      entities: [User, Post],
      synchronize: true,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      // use graphql-ws subscriptions server
      subscriptions: { 'graphql-ws': true },
      // ensure context works for HTTP and websocket
      context: ({ req, connection }) => {
        if (connection && connection.context) {
          return { req: connection.context };
        }
        return { req };
      },
      sortSchema: true,
    }),
    UsersModule,
    AuthModule,
    PostsModule,
  ],
  providers: [AppResolver],
})
export class AppModule {}
