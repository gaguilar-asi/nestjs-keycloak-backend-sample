import { Controller, Get, Req, Res } from "@nestjs/common";
import { AuthService } from "./auth.service";
import express from "express";
import { ConfigService } from "@nestjs/config";

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private configService: ConfigService
    ) {}

    @Get('login')
    async login(@Res() res: express.Response) {
        const { url, code_verifier } = await this.authService.getLoginContext();

        // Provide temporary cookie
        res.cookie('pkce_verifier', code_verifier, { httpOnly: true, secure: true });

        res.redirect(url);
    }

    @Get('callback')
    async callback(@Req() req: express.Request, @Res() res: express.Response) {
        const code_verifer = req.cookies['pkce_verifier'];

        const fullUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;

        const tokens = await this.authService.exchangeCode(fullUrl, code_verifer);

         // Provide actual cookie
        res.cookie('access_token', tokens.access_token, { 
            httpOnly: true,
            path: "/",
            secure: true,
            sameSite: 'lax',
            maxAge: 60000
        });

        res.clearCookie('pkce_verifier');

        //res.redirect('http://localhost:5173');
        res.redirect(this.configService.get<string>('FRONTEND_REDIRECT_URI')!);
    }
}