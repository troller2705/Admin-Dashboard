import { Component } from '@angular/core';
import { ThemeService } from '../_services/theme.service'; // Adjust path

@Component({
  selector: 'app-theme-toggle',
  templateUrl: `./theme-toggle.component.html`,
})
export class ThemeToggleComponent {
  constructor(public themeService: ThemeService) {}
}
