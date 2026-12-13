import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientService } from '../../shared/services/client';
import { AuthService } from '../../shared/services/auth';
import { MainInput } from '../../shared/components/main-input/main-input';
import { Button } from '../../shared/components/button/button';
import { Router, RouterLink } from '@angular/router';
import { ClientType } from '../../shared/interfaces/interfaces';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [ReactiveFormsModule, MainInput, Button, RouterLink],
  templateUrl: './clients.html',
  styleUrl: './clients.css'
})
export class Clients implements OnInit {
  clientService = inject(ClientService);
  authService = inject(AuthService);
  router = inject(Router);

  searchQuery = signal('');

  isModalOpen = signal(false);
  isSubmitting = signal(false);
  editingClientId = signal<string | null>(null);

  isSubModalOpen = signal(false);
  selectedClientId = signal<string | null>(null);

  isViewModalOpen = signal(false);
  viewingClient = signal<ClientType | null>(null);

  clientForm = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl('', { nonNullable: true, validators: [
        Validators.required,
        Validators.pattern(/^\+?[0-9]{10,15}$/)
      ] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] })
  });

  subForm = new FormGroup({
    type: new FormControl('month', { nonNullable: true, validators: [Validators.required] }),
    startDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    endDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    price: new FormControl(2000, { nonNullable: true, validators: [Validators.required, Validators.min(1)] })
  });

  filteredClients = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const clients = this.clientService.clients();

    if (!query) return clients;

    return clients.filter(c =>
      c.firstName.toLowerCase().includes(query) ||
      c.lastName.toLowerCase().includes(query) ||
      c.phone.includes(query)
    );
  });

  ngOnInit() {
    this.clientService.loadClients();
  }

  openAddModal() {
    this.editingClientId.set(null);
    this.clientForm.reset();
    this.isModalOpen.set(true);
  }

  openEditModal(client: ClientType) {
    this.editingClientId.set(client.id);
    this.clientForm.patchValue({
      firstName: client.firstName,
      lastName: client.lastName,
      phone: client.phone,
      email: client.email
    });
    this.isModalOpen.set(true);
  }

  onSubmit() {
    this.clientForm.markAllAsTouched();
    if (this.clientForm.valid) {
      this.isSubmitting.set(true);

      if (this.editingClientId()) {
        this.clientService.updateClient(this.editingClientId()!, this.clientForm.value as any);
      } else {
        this.clientService.addClient(this.clientForm.value as any);
      }

      setTimeout(() => {
        this.isSubmitting.set(false);
        this.isModalOpen.set(false);
        this.clientForm.reset();
        this.editingClientId.set(null);
      }, 500);
    }
  }

  openSubModal(clientId: string, existingSub?: any) {
    this.selectedClientId.set(clientId);

    if (existingSub) {
      this.subForm.patchValue({
        type: existingSub.type,
        startDate: existingSub.startDate,
        endDate: existingSub.endDate,
        price: existingSub.price
      });
    } else {
      this.subForm.patchValue({ type: 'month' });
      this.onTypeChange();
    }

    this.isSubModalOpen.set(true);
  }

  onTypeChange() {
    const type = this.subForm.controls.type.value;
    const startDate = new Date();
    const endDate = new Date();

    if (type === 'month') {
      endDate.setMonth(startDate.getMonth() + 1);
    } else if (type === 'quarter') {
      endDate.setMonth(startDate.getMonth() + 3);
    } else if (type === 'year') {
      endDate.setFullYear(startDate.getFullYear() + 1);
    }

    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    this.subForm.patchValue({
      startDate: formatDate(startDate),
      endDate: formatDate(endDate)
    });
  }

  onSubmitSubscription() {
    this.subForm.markAllAsTouched();
    if (this.subForm.valid && this.selectedClientId()) {
      this.clientService.addSubscription(this.selectedClientId()!, this.subForm.value);
      this.isSubModalOpen.set(false);
      this.subForm.reset();
    }
  }

  openViewModal(client: ClientType) {
    this.viewingClient.set(client);
    this.isViewModalOpen.set(true);
  }

  getSubscriptionTypeName(type?: string): string {
    if (type === 'month') return 'Месяц';
    if (type === 'quarter') return '3 месяца';
    if (type === 'year') return 'Год';
    return '—';
  }

  deleteClient(id: string) {
    if (confirm('Вы уверены, что хотите удалить этого клиента?')) {
      this.clientService.deleteClient(id);
    }
  }

  logout() {
    this.authService.logout();
  }

  getError(controlName: keyof typeof this.clientForm.controls): string {
    const control = this.clientForm.controls[controlName];
    if (control.hasError("required")) return "Обязательное поле";
    if (control.hasError("email")) return "Неверный формат";
    if (controlName === 'phone' && control.hasError("pattern")) return "Только цифры (от 10 до 15)";
    return "";
  }

  getUserInitial(): string {
    const name = this.authService.currentUser()?.username;
    return name ? name.charAt(0).toUpperCase() : 'A';
  }
}
