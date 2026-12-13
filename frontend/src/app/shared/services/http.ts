import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthUserType, NewClientType, NewUserType, ResponseClients, ResponseFromServer, ResponseFromServerUserData } from '../interfaces/interfaces';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  login(user: AuthUserType) {
    return this.http.post<ResponseFromServer>(`${this.apiUrl}/users/login`, user, { withCredentials: true });
  }

  register(user: NewUserType) {
    return this.http.post<ResponseFromServer>(`${this.apiUrl}/users/register`, user, { withCredentials: true });
  }

  getMe() {
    return this.http.get<ResponseFromServerUserData>(`${this.apiUrl}/users/me`, { withCredentials: true });
  }

  getClients() {
    return this.http.get<ResponseClients>(`${this.apiUrl}/users/clients`, { withCredentials: true });
  }

  addClient(client: NewClientType) {
    return this.http.post<{ status: number, client: any }>(`${this.apiUrl}/users/clients`, client, { withCredentials: true });
  }

  updateClient(id: string, client: Partial<NewClientType>) {
    return this.http.patch<{ status: number, client: any }>(`${this.apiUrl}/users/clients/${id}`, client, { withCredentials: true });
  }

  deleteClient(id: string) {
    return this.http.delete<{ status: number, message: string }>(`${this.apiUrl}/users/clients/${id}`, { withCredentials: true });
  }

  addSubscription(clientId: string, subscription: any) {
    return this.http.post<{ status: number, client: any }>(
      `${this.apiUrl}/users/clients/${clientId}/subscription`,
      subscription,
      { withCredentials: true }
    );
  }

  getMySubscription() {
    return this.http.get<{ status: number, subscription: any, name: string }>(
      `${this.apiUrl}/users/my-subscription`,
      { withCredentials: true }
    );
  }
}
