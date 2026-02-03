import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ContentService } from '../_services/content.service';
import { SiteContextService } from '../_services/site-context.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  stats = signal<any>(null);

  constructor() {
    effect(() => {
      this.siteService.activeSite();
      this.loadStats();
    });
  }

  loadStats() {
    this.contentService.getDashboardStats().subscribe({
      next: (data) => this.stats.set(data),
      error: (err) => console.error(err)
    });
  }
}
