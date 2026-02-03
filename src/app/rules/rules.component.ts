import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RulesService } from '../_services/rules.service';
import { Rule, GuildRequirement } from '../_models/rule.model';
import { SiteContextService } from '../_services/site-context.service';
import { ContentService } from '../_services/content.service';

@Component({
  selector: 'app-rules',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rules.component.html',
  styleUrl: './rules.component.css'
})
export class RulesComponent {
  private rulesService = inject(RulesService);
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  rules = signal<Rule[]>([]);
  isLoading = signal(false);

  // CACHES
  roleNameMap = signal<Map<string, string>>(new Map());
  guildNameMap = signal<Map<string, string>>(new Map()); // <--- New!
  guildRolesMap = signal<Map<string, any[]>>(new Map());

  // List of available guilds for the Dropdown
  availableGuilds = signal<any[]>([]);

  // FORM STATE
  showForm = signal(false);
  isNew = signal(true);

  emptyRule: Partial<Rule> = {
    name: '', category: 'admin', description: '', mode: 'any', guilds: []
  };
  currentRule: Partial<Rule> = { ...this.emptyRule };

  constructor() {
    this.initData();
  }

  initData() {
    this.isLoading.set(true);

    // 1. Load Rules
    this.rulesService.getAll().subscribe({
      next: (data) => {
        this.rules.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });

    // 2. Load ALL Roles/Guilds from DB (The "Small Fix")
    this.contentService.getGuilds().subscribe({
      next: (guildConfigs) => {
        // guildConfigs = [{ guildId: "...", guildName: "...", roles: [...] }, ...]

        this.availableGuilds.set(guildConfigs); // Store for Dropdown

        const rMap = new Map<string, string>();
        const gRolesMap = new Map<string, any[]>();
        const gNameMap = new Map<string, string>();

        guildConfigs.forEach(config => {
          // Map Guild ID -> Roles
          gRolesMap.set(config.guildId, config.roles);

          // Map Guild ID -> Name
          gNameMap.set(config.guildId, config.guildName);

          // Map Role ID -> Name
          config.roles.forEach((r: any) => {
            rMap.set(r.id, r.name);
          });
        });

        this.roleNameMap.set(rMap);
        this.guildRolesMap.set(gRolesMap);
        this.guildNameMap.set(gNameMap);
      },
      error: (err) => console.error("Failed to load roles", err)
    });
  }

  // --- HELPERS ---

  getGuildName(id: string): string {
    // 1. Try DB Name
    if (this.guildNameMap().has(id)) return this.guildNameMap().get(id)!;

    // 2. Fallback to Site Config
    const site = this.siteService.sites.find(s => s.guildId === id);
    return site ? site.name : id;
  }

  getRoleName(id: string): string {
    return this.roleNameMap().get(id) || id;
  }

  getAvailableRoles(guildId: string): any[] {
    return this.guildRolesMap().get(guildId) || [];
  }

  // --- CRUD ACTIONS ---

  createNew() {
    this.currentRule = JSON.parse(JSON.stringify(this.emptyRule));
    this.isNew.set(true);
    this.showForm.set(true);
  }

  editRule(rule: Rule) {
    this.currentRule = JSON.parse(JSON.stringify(rule));
    this.isNew.set(false);
    this.showForm.set(true);
  }

  deleteRule(rule: Rule) {
    if(!confirm(`Delete rule "${rule.name}"?`)) return;
    this.rulesService.delete(rule.name).subscribe(() => this.initData());
  }

  save() {
    this.rulesService.save(this.currentRule).subscribe(() => {
      this.showForm.set(false);
      this.initData();
    });
  }

  addGuild() {
    if (!this.currentRule.guilds) this.currentRule.guilds = [];
    // Default to first available guild from DB
    const defaultId = this.availableGuilds()[0]?.guildId || '';
    this.currentRule.guilds.push({ guildId: defaultId, mode: 'any', roles: [] });
  }

  removeGuild(index: number) {
    this.currentRule.guilds?.splice(index, 1);
  }

  toggleRole(guildReq: GuildRequirement, roleId: string) {
    const index = guildReq.roles.indexOf(roleId);
    if (index > -1) guildReq.roles.splice(index, 1);
    else guildReq.roles.push(roleId);
  }
}
