import { Component, inject, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SiteContextService } from '../_services/site-context.service';
import { User, GuildData } from '../_models/user.model';
// ... other imports (UserService, NgbPagination, etc.)

@Component({
  selector: 'app-user-list',
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbTooltipModule],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent {
  private http = inject(HttpClient);
  public siteService = inject(SiteContextService); // Public for template access

  // --- State Signals ---
  users = signal<User[]>([]);
  roleMap = signal<Map<string, string>>(new Map());
  isLoading = signal<boolean>(false);
  totalUsers = signal<number>(0);

  // --- Pagination & Search State ---
  page = 1;
  pageSize = 10;
  searchTerm = '';

  constructor() {
    // EFFECT: When Site Changes -> 1. Reload Roles, 2. Reload Users
    effect(() => {
      const currentSite = this.siteService.activeSite();

      // Reset view to page 1
      this.page = 1;

      // Fetch new data
      this.loadRoles(currentSite.guildId);
      this.loadUsers();
    });
  }

  // --- Data Fetching ---

  loadUsers() {
    this.isLoading.set(true);

    // Get the ID of the site we are currently viewing
    const currentGuildId = this.siteService.activeSite().guildId;

    let params = new HttpParams()
      .set('page', this.page)
      .set('limit', this.pageSize)
      .set('search', this.searchTerm)
      .set('guildId', currentGuildId); // <--- Add this line!

    this.http.get<{ users: User[], total: number }>(`${this.siteService.db}/api/users`, { params })
      .subscribe({
        next: (res) => {
          this.users.set(res.users);
          this.totalUsers.set(res.total);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Failed to load users', err);
          this.isLoading.set(false);
        }
      });
  }

  loadRoles(guildId: string) {
    // Fetch the role config for the specific guild we are viewing
    this.http.get<any[]>(`${this.siteService.db}/api/content/roles/${guildId}`).subscribe({
      next: (rolesData) => {
        const newMap = new Map<string, string>();
        rolesData.forEach((r: any) => newMap.set(r.id, r.name));
        this.roleMap.set(newMap);
      },
      error: () => console.warn('Could not load roles for this guild')
    });
  }

  onSearch() {
    this.page = 1;
    this.loadUsers();
  }

  triggerSync(user: User) {
    if (confirm(`Sync ${user.username} with Discord now?`)) {
        // Call your n8n webhook or backend trigger here
        this.http.post(`http://10.25.25.183:5678/webhook/sync-permissions`, { guildId: this.siteService.activeSite().guildId, discordId: user.discordId }).subscribe(() => {
            alert('Sync started!');
        });
    }
  }

  // --- Template Helpers ---

  getAvatarUrl(user: User): string {
    return user.avatarHash
      ? `https://cdn.discordapp.com/avatars/${user.discordId}/${user.avatarHash}.png`
      : 'assets/default-discord.png';
  }

  // Find the guild data object that matches the CURRENTLY selected site
  getGuildData(user: User): GuildData | undefined {
    const activeGuildId = this.siteService.activeSite().guildId;
    return user.guilds?.find(g => g.guildId === activeGuildId);
  }

  getRoleName(roleId: string): string {
    return this.roleMap().get(roleId) || 'Unknown Role';
  }
}
