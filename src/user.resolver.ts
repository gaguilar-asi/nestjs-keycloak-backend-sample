import { Query, Resolver } from "@nestjs/graphql";
import { CurrentUser } from "./auth.decorator";
import { UseGuards } from "@nestjs/common";
import { GqlAuthGuard } from "./auth.guard";
import { User } from "./user.schema";

@Resolver()
export class UserResolver {
    
    @Query(() => String)
    healthCheck() {
        return "Backend-for-Frontend is online"
    }

    @Query(() => User)
    @UseGuards(GqlAuthGuard)
    async me(@CurrentUser() user: any) {
        return {
            id: user.id,
            email: user.email,
            groups: user.groups
        }
    }
}