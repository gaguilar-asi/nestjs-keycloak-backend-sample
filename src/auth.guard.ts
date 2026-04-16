import { CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { createRemoteJWKSet, jwtVerify } from "jose";

export class GqlAuthGuard implements CanActivate {
    private JWKS = createRemoteJWKSet(new URL('http://localhost:8080/realms/testRealm/protocol/openid-connect/certs'));

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const ctx = GqlExecutionContext.create(context);

        const { req } = ctx.getContext();

        // 1. read the session from httpOnly cookie
        // Get access_token by cookies
        const token = req.cookies['access_token'];
        if (!token) {
            //throw new UnauthorizedException('No access token provided');
            return false;
        }

        try {
            // Add the user payload in the request
            //2. Validates the session (via Keycloak/session endpoint or configured session strategy)
            const { payload } = await jwtVerify(token, this.JWKS, {
                audience: 'backendtest',
                issuer: 'http://localhost:8080/realms/testRealm',
            });

            //3. Hydrate GraphQL context with user details
            req.user = {
                id: payload.sub,
                email: payload.email,
                groups: payload.groups || []
            };

            return true;
        } catch (error) {
            // throw new UnauthorizedException('Invalid access token');
            console.error(error);
            return false;
        }
    }
    
}