import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MainInput } from '../../../shared/components/main-input/main-input';
import { Button } from '../../../shared/components/button/button';
import { AuthService } from '../../../shared/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, MainInput, Button],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  authService = inject(AuthService);
  router = inject(Router);

  attentionMessage = signal("");
  isLoading = signal(false);

  registerForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    passwordConfirm: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  nameError(): string {
    return this.registerForm.controls.name.hasError("required") ? "Введите имя" : "";
  }

  emailError(): string {
    const control = this.registerForm.controls.email;
    if (control.hasError("required")) return "Введите почту";
    if (control.hasError("email")) return "Неверный формат почты";
    return "";
  }

  passwordError(): string {
    const control = this.registerForm.controls.password;
    if (control.hasError("required")) return "Введите пароль";
    if (control.hasError("minlength")) return "Минимум 6 символов";
    return "";
  }

  confirmPasswordError(): string {
    const control = this.registerForm.controls.passwordConfirm;
    if (control.hasError("required")) return "Повторите пароль";
    if (control.value !== this.registerForm.controls.password.value) return "Пароли не совпадают";
    return "";
  }

  onSubmit() {
    this.registerForm.markAllAsTouched();

    if (this.registerForm.controls.password.value !== this.registerForm.controls.passwordConfirm.value) {
      this.attentionMessage.set("Пароли не совпадают");
      return;
    }

    if (this.registerForm.valid) {
      this.isLoading.set(true);
      this.attentionMessage.set("");

      this.authService.register(
        this.registerForm.controls.name.value,
        this.registerForm.controls.email.value,
        this.registerForm.controls.password.value,
        this.registerForm.controls.passwordConfirm.value
      ).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.status === 200) {
            this.router.navigate(['/login']);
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
