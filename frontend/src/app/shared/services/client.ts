import { inject, Injectable, signal } from '@angular/core';
import { HttpService } from './http';
import { ClientType, NewClientType } from '../interfaces/interfaces';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private http = inject(HttpService);

  public clients = signal<ClientType[]>([]);
  public isLoading = signal<boolean>(false);

  loadClients() {
    this.isLoading.set(true);
    this.http.getClients().subscribe({
      next: (res) => {
        this.clients.set(res.clients);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Ошибка загрузки клиентов', err);
        this.isLoading.set(false);
      }
    });
  }

  addClient(client: NewClientType) {
    this.http.addClient(client).subscribe({
      next: (res) => {
        this.clients.update(prev => [...prev, res.client]);
      }
    });
  }

  updateClient(id: string, client: Partial<NewClientType>) {
    this.http.updateClient(id, client).subscribe({
      next: (res) => {
        this.clients.update(prev => prev.map(c => c.id === id ? res.client : c));
      }
    });
  }

  deleteClient(id: string) {
    this.http.deleteClient(id).subscribe({
      next: () => {
        this.clients.update(prev => prev.filter(c => c.id !== id));
      }
    });
  }

  addSubscription(clientId: string, subscription: any) {
    this.http.addSubscription(clientId, subscription).subscribe({
      next: (res) => {
        this.clients.update(prev => prev.map(c => c.id === clientId ? res.client : c));
      }
    });
  }
}
