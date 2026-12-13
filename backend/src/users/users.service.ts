import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';

export const SESSION_COOKIE = 'session_token';

@Injectable()
export class UsersService {
    private sessions = new Map<string, string>();

    startSession(userId: string, response: Response) {
        const token = crypto.randomUUID();
        this.sessions.set(token, userId);

        response.cookie(SESSION_COOKIE, token, {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 1000
        });
    }

    requireUserId(cookieToken?: string): string {
        if (!cookieToken) {
            throw new UnauthorizedException('Войдите в аккаунт');
        }

        const userId = this.sessions.get(cookieToken);
        if (!userId) {
            throw new UnauthorizedException('Токен неверный или просрочен');
        }

        return userId;
    }
}