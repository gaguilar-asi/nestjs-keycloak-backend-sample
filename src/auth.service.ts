import { Injectable, OnModuleInit } from "@nestjs/common";
import { authorizationCodeGrant, buildAuthorizationUrl, calculatePKCECodeChallenge, Configuration, discovery, randomPKCECodeVerifier, allowInsecureRequests } from 'openid-client'

@Injectable()
export class AuthService implements OnModuleInit {
    private config: Configuration | undefined;
    private readonly redirectUri: string = 'http://localhost:3000/auth/callback';

    async onModuleInit() {
        this.config = await discovery(
            new URL('http://localhost:8080/realms/testRealm'),
            'backendtest',
            'SKETc3Kx1oClnWpZYrOKwSVJqrCZWxVZ', // Supposedly ClientMetaData, but in our case it should be the client secret key
            undefined, // Supposedly ClientAth, but this can be undefined for now
            { 
                execute: [allowInsecureRequests] // FOR DEV ONLY
            }
        );
    
        allowInsecureRequests(this.config); // FOR DEV ONLY
    }

    async getLoginContext() {
        // Why is this randomPKCECOndeVerifier when I don't even have one?
        // We could use the client's backend PKCE Code Verifier
        const code_verifier = randomPKCECodeVerifier();

        const code_challenge = await calculatePKCECodeChallenge(code_verifier);

        const parameters: Record<string, string> = {
            redirect_uri: this.redirectUri,
            scope: 'openid',
            code_challenge,
            code_challenge_method: 'S256',
        }

        const url = buildAuthorizationUrl(this.config!, parameters);

        return { url: url.href, code_verifier };
    }

    async exchangeCode( url: string, code_verifier: string) {
        const currentURL = new URL(url);
        const tokens = await authorizationCodeGrant(this.config!, currentURL, { pkceCodeVerifier: code_verifier });
        return tokens;
    }
}