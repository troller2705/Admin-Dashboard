import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { SiteContextService } from '../_services/site-context.service';
import { ThemeToggleComponent } from "../theme-toggle/theme-toggle.component";
import { HasRuleDirective } from "../_directives/has-rule.directive";

@Component({
  selector: 'app-nav',
  imports: [RouterModule, NgbNavModule, FormsModule, ThemeToggleComponent, HasRuleDirective],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.css'
})
export class NavComponent {
  public siteService = inject(SiteContextService); // Public for template access
  localStorage = localStorage;
  private router = inject(Router);
  active = 1;

  constructor() {
    switch (window.location.pathname) {
      case '/dashboard':
        this.active = 1;
        break;
      case '/users':
        this.active = 2;
        break;
      case '/projects':
        this.active = 4;
        break;
      case '/login':
        this.active = 5;
        break;
      case '/bios':
        this.active = 6;
        break;
      case '/vars':
        this.active = 7;
        break;
      case '/tags':
        this.active = 8;
        break;
      case '/rules':
        this.active = 9;
        break;
      case '/templates':
        this.active = 10;
        break;
    }
  }

  logout() {
    // 1. Remove the token
    localStorage.removeItem('auth_token');
    // 2. Send them back to Login
    this.router.navigate(['/login']);
  }
}
