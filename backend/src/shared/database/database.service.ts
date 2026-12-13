import { Injectable } from '@nestjs/common';
import { ClientDbRecord, UserDbRecord } from './models';

@Injectable()
export class DatabaseService {
    private jsonServerIP = 'http://localhost:3001';

    public async createUser(record: UserDbRecord): Promise<void> {
        await fetch(`${this.jsonServerIP}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record)
        });
    }

    public async getUserByUid(uid: string): Promise<UserDbRecord | null> {
        const response = await fetch(`${this.jsonServerIP}/users?id=${encodeURIComponent(uid)}`);
        if (!response.ok) throw new Error(`Ошибка базы данных: ${response.status}`);
        const users: UserDbRecord[] = await response.json();
        return users.length > 0 ? users[0] : null;
    }

    public async getUserByEmail(email: string): Promise<UserDbRecord | null> {
        const response = await fetch(`${this.jsonServerIP}/users?email=${encodeURIComponent(email)}`);
        if (!response.ok) throw new Error(`Ошибка базы данных: ${response.status}`);
        const users: UserDbRecord[] = await response.json();
        return users.length > 0 ? users[0] : null;
    }

    // --- РАБОТА С КЛИЕНТАМИ ---
    public async addClientToUser(client: ClientDbRecord, userUID: string): Promise<void> {
        const user = await this.getUserByUid(userUID);
        if (!user) return;

        if (!user.data.clients) user.data.clients = [];
        user.data.clients.push(client);

        await fetch(`${this.jsonServerIP}/users/${userUID}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: user.data })
        });
    }

    public async updateClientForUser(client: ClientDbRecord, userUID: string): Promise<void> {
        const user = await this.getUserByUid(userUID);
        if (!user) return;

        user.data.clients = user.data.clients.map(c => c.id === client.id ? client : c);

        await fetch(`${this.jsonServerIP}/users/${userUID}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: user.data })
        });
    }

    public async deleteClientForUser(clientId: string, userUID: string): Promise<void> {
        const user = await this.getUserByUid(userUID);
        if (!user) return;

        user.data.clients = user.data.clients.filter(c => c.id !== clientId);

        await fetch(`${this.jsonServerIP}/users/${userUID}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: user.data })
        });
    }

    // --- ПОИСК КЛИЕНТА ПО EMAIL (ДЛЯ ПРОФИЛЯ) ---
    public async findClientByEmail(email: string): Promise<ClientDbRecord | null> {
        const response = await fetch(`${this.jsonServerIP}/users`);
        if (!response.ok) throw new Error(`Ошибка базы данных: ${response.status}`);

        const users: UserDbRecord[] = await response.json();

        for (const user of users) {
            if (user.data && user.data.clients) {
                const client = user.data.clients.find(c => c.email === email);
                if (client) return client;
            }
        }
        return null;
    }
}