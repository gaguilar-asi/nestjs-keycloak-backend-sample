import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserResolver } from './user.resolver';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      context: ({ req, res }) => ({req, res})
    }),
    ConfigModule.forRoot({
      isGlobal: true
    })
  ],
  controllers: [AuthController],
  providers: [AuthService, UserResolver],
})
export class AppModule {}
