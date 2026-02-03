import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';

export interface SiteConfig {
  id: string;
  name: string;
  guildId: string; // <--- Critical for mapping users to Discord roles
}

@Injectable({ providedIn: 'root' })
export class SiteContextService {
  db = environment.apiUrl;
  // Define your sites here.
  // TIP: You can find the Guild ID by right-clicking your Server Icon in Discord -> "Copy Server ID"
  readonly sites: SiteConfig[] = [
    {
      id: 'crossclaw',
      name: 'CrossClaw',
      guildId: '1369395444995850340' // Replace with your actual Guild ID for Site A
    },
    {
      id: 'crimsonchains',
      name: 'Crimson Chains',
      guildId: '1380373739551854602' // Replace with your actual Guild ID for Site B
    },
    {
      id: 'portfolio',
      name: 'Portfolio',
      guildId: 'null' // Replace with your actual Guild ID for Site B
    }
  ];

  // The active site signal (Default to the first site)
  activeSite = signal<SiteConfig>(this.sites[0]);

  // Action to switch context
  switchSite(siteId: string) {
    const found = this.sites.find(s => s.id === siteId);
    if (found) {
      this.activeSite.set(found);

      // Optional: Save preference to localStorage so it remembers on refresh
      localStorage.setItem('preferredSite', siteId);
    }
  }

  constructor() {
    // Restore selection on load
    const saved = localStorage.getItem('preferredSite');
    if (saved) {
      this.switchSite(saved);
    }
  }
}
