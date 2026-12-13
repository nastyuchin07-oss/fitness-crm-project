import { Component, Input } from '@angular/core';

@Component({
  selector: 'main-button',
  standalone: true,
  templateUrl: './button.html',
  styleUrl: './button.css'
})
export class Button {
  @Input() title: string = "";
  @Input() type_button: string = "button";
  @Input() type_css: boolean = false;
  @Input() disabled: boolean = false;
  @Input() action = () => {};
}
