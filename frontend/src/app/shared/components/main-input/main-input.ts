import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'main-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './main-input.html',
  styleUrl: './main-input.css'
})
export class MainInput {
  @Input() type_input = 'text';
  @Input() title = '';
  @Input() placeholder = '';
  @Input() control: FormControl<any> = new FormControl('');
  @Input() alert?: string;
}
