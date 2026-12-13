import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MainInput } from '../../../shared/components/main-input/main-input';
import { Button } from '../../../shared/components/button/button';
import { AuthService } from '../../../shared/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, MainInput, Button],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  authService = inject(AuthService);
  router = inject(Router);

  attentionMessage = signal("");
  isLoading = signal(false);

  loginForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] })
  });

  emailError(): string {
    const control = this.loginForm.controls.email;
    if (control.hasError("required")) return "Введите почту";
    if (control.hasError("email")) return "Неверный формат почты";
    return "";
  }

  passwordError(): string {
    const control = this.loginForm.controls.password;
    if (control.hasError("required")) return "Введите пароль";
    if (control.hasError("minlength")) return "Минимум 6 символов";
    return "";
  }

  onSubmit() {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.attentionMessage.set("");

      this.authService.login(
        this.loginForm.controls.email.value,
        this.loginForm.controls.password.value
      ).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.status === 200) {
            this.authService.checkAuth().subscribe({
              next: () => {
                const role = this.authService.currentUser()?.role;
                if (role === 'admin') {
                  this.router.navigate(['/dashboard']);
                } else {
                  this.router.navigate(['/profile']);
                }
              }
            });
          } else {
            this.attentionMessage.set(res.message);
          }
        },
        error: () => {
          this.isLoading.set(false);
          this.attentionMessage.set('Ошибка соединения с сервером');
        }
      });
    }
  }
}
