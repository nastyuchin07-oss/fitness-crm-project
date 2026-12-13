import {
    Body, Controller, Get, Post, Res, Cookies, NotFoundException,
    Patch, Param, Delete
} from '@nestjs/common';
import type { Response } from 'express';
import { DatabaseService } from '../shared/database/database.service';
import { UsersService, SESSION_COOKIE } from './users.service';
import type { CreateUserRequest, AuthUserRequest, CreateClientRequest } from './dto/models';
import { UserDbRecord, ClientDbRecord } from '../shared/database/models';

@Controller('users')
export class UsersController {
    constructor(
        private readonly databaseService: DatabaseService,
        private readonly usersService: UsersService
    ) {}

    // --- АВТОРИЗАЦИЯ ---
    @Post('register')
    async registerUser(@Body() body: CreateUserRequest, @Res({ passthrough: true }) response: Response) {
        const existingUser = await this.databaseService.getUserByEmail(body.email);
        if (existingUser) return { status: 400, message: 'Пользователь уже существует' };

        const user: UserDbRecord = {
            id: crypto.randomUUID(),
            username: body.name,
            password: body.password,
            email: body.email,
            role: 'client',
            data: {}
        };

        await this.databaseService.createUser(user);
        this.usersService.startSession(user.id, response);

        return { status: 200, message: 'success', uid: user.id, name: user.username, role: user.role };
    }

    @Post('login')
    async login(@Body() body: AuthUserRequest, @Res({ passthrough: true }) response: Response) {
        const user = await this.databaseService.getUserByEmail(body.email);
        if (!user || user.password !== body.password) {
            return { status: 401, message: 'Неверный email или пароль' };
        }

        this.usersService.startSession(user.id, response);
        return { status: 200, message: 'success', uid: user.id, name: user.username, role: user.role };
    }

    @Get('me')
    async getMe(@Cookies(SESSION_COOKIE) cookieToken?: string) {
        const userId = this.usersService.requireUserId(cookieToken);
        const user = await this.databaseService.getUserByUid(userId);
        if (!user) throw new NotFoundException('Пользователь не найден');

        const { password, ...safeUser } = user;
        return { status: 200, message: 'success', user: safeUser };
    }

    // --- КЛИЕНТЫ ---
    @Get('clients')
    async getClients(@Cookies(SESSION_COOKIE) cookieToken?: string) {
        const userId = this.usersService.requireUserId(cookieToken);
        const user = await this.databaseService.getUserByUid(userId);
        return { status: 200, clients: user?.data.clients || [] };
    }

    @Post('clients')
    async addClient(
        @Body() body: CreateClientRequest,
        @Cookies(SESSION_COOKIE) cookieToken?: string,
    ) {
        const userId = this.usersService.requireUserId(cookieToken);

        const newClient: ClientDbRecord = {
            id: crypto.randomUUID(),
            firstName: body.firstName,
            lastName: body.lastName,
            phone: body.phone,
            email: body.email,
        };

        await this.databaseService.addClientToUser(newClient, userId);
        return { status: 200, client: newClient };
    }

    @Patch('clients/:id')
    async updateClient(
        @Param('id') clientId: string,
        @Body() body: Partial<CreateClientRequest>,
        @Cookies(SESSION_COOKIE) cookieToken?: string,
    ) {
        const userId = this.usersService.requireUserId(cookieToken);
        const user = await this.databaseService.getUserByUid(userId);
        const existingClient = user?.data.clients?.find(c => c.id === clientId);

        if (!existingClient) throw new NotFoundException('Клиент не найден');

        const updatedClient: ClientDbRecord = {
            ...existingClient,
            ...body
        };

        await this.databaseService.updateClientForUser(updatedClient, userId);
        return { status: 200, client: updatedClient };
    }

    @Delete('clients/:id')
    async deleteClient(
        @Param('id') clientId: string,
        @Cookies(SESSION_COOKIE) cookieToken?: string,
    ) {
        const userId = this.usersService.requireUserId(cookieToken);
        await this.databaseService.deleteClientForUser(clientId, userId);
        return { status: 200, message: 'deleted' };
    }

    @Post('clients/:id/subscription')
    async addSubscription(
        @Param('id') clientId: string,
        @Body() body: { type: string, startDate: string, endDate: string, price: number },
        @Cookies(SESSION_COOKIE) cookieToken?: string,
    ) {
        const userId = this.usersService.requireUserId(cookieToken);
        const user = await this.databaseService.getUserByUid(userId);
        const existingClient = user?.data.clients?.find(c => c.id === clientId);

        if (!existingClient) throw new NotFoundException('Клиент не найден');

        const subscription = {
            id: existingClient.subscription?.id || crypto.randomUUID(),
            type: body.type,
            startDate: body.startDate,
            endDate: body.endDate,
            status: 'active',
            price: body.price
        };

        const updatedClient: any = {
            ...existingClient,
            subscription
        };

        await this.databaseService.updateClientForUser(updatedClient, userId);
        return { status: 200, client: updatedClient };
    }

    @Get('my-subscription')
    async getMySubscription(@Cookies(SESSION_COOKIE) cookieToken?: string) {
        const userId = this.usersService.requireUserId(cookieToken);
        const user = await this.databaseService.getUserByUid(userId);

        if (!user) throw new NotFoundException('Пользователь не найден');

        if (user.role === 'admin') return { status: 200, subscription: null, name: user.username };

        const client = await this.databaseService.findClientByEmail(user.email);

        return {
            status: 200,
            subscription: client?.subscription || null,
            name: client ? `${client.lastName} ${client.firstName}` : user.username
        };
    }
}