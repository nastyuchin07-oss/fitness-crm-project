import { inject, Injectable, signal } from '@angular/core';
import { HttpService } from './http';
import { Router } from '@angular/router';
import { UserType } from '../interfaces/interfaces';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpService);
  private router = inject(Router);

  public currentUser = signal<UserType | null>(null);

  login(email: string, password: string) {
    return this.http.login({ email, password }).pipe(
      tap((res) => {
        if (res.status === 200) {
          this.http.getMe().subscribe({
            next: (me) => this.currentUser.set(me.user)
          });
        }
      })
    );
  }

  register(name: string, email: string, password: string, passwordConfirm: string) {
    return this.http.register({ name, email, password, passwordConfirm });
  }

  checkAuth() {
    return this.http.getMe().pipe(
      tap((res) => this.currentUser.set(res.user))
    );
  }

  logout() {
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
