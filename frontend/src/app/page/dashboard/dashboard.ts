import { Component, computed, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientService } from '../../shared/services/client';
import { AuthService } from '../../shared/services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  clientService = inject(ClientService);
  authService = inject(AuthService);
  router = inject(Router);

  ngOnInit() {
    if (this.clientService.clients().length === 0) {
      this.clientService.loadClients();
    }
  }

  totalClients = computed(() => this.clientService.clients().length);

  activeSubscriptions = computed(() => {
    return this.clientService.clients().filter(c => c.subscription?.status === 'active').length;
  });

  expiringSoon = computed(() => {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    return this.clientService.clients().filter(c => {
      if (!c.subscription || c.subscription.status !== 'active') return false;
      const endDate = new Date(c.subscription.endDate);
      return endDate >= today && endDate <= nextWeek;
    }).length;
  });

  logout() {
    this.authService.logout();
  }

  getUserInitial(): string {
    const name = this.authService.currentUser()?.username;
    return name ? name.charAt(0).toUpperCase() : 'A';
  }
}
