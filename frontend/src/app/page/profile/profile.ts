import { Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../shared/services/auth';
import { Router } from '@angular/router';
import { HttpService } from '../../shared/services/http';
import { SubscriptionType } from '../../shared/interfaces/interfaces';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  authService = inject(AuthService);
  httpService = inject(HttpService);
  router = inject(Router);

  subscription = signal<SubscriptionType | null>(null);
  isLoading = signal(true);

  ngOnInit() {
    if (this.authService.currentUser()?.role === 'admin') {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.httpService.getMySubscription().subscribe({
      next: (res) => {
        this.subscription.set(res.subscription);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  logout() {
    this.authService.logout();
  }
}
