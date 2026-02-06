import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Project } from '../_models/project.model';
import { Bio } from '../_models/bio.model';
import { Var } from '../_models/var.model';
import { Tag } from '../_models/tag.model';
import { BioTemplate } from '../_models/template.model';
import { SiteContextService } from './site-context.service';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private http = inject(HttpClient);
  private siteService = inject(SiteContextService);

  /**
   * Helper: Always attach the current Site ID to requests.
   * This ensures we read/write to the correct DB (Crimson vs CrossClaw).
   */
  private getParams() {
    return new HttpParams().set('site', this.siteService.activeSite().id);
  }

  // ==========================================================
  // PROJECTS
  // ==========================================================

  getProjects() {
    return this.http.get<Project[]>(`${this.siteService.db}/api/content/projects`, {
      params: this.getParams()
    });
  }

  getProject(id: string) {
    return this.http.get<Project>(`${this.siteService.db}/api/content/projects/${id}`, {
      params: this.getParams()
    });
  }

  createProject(project: Partial<Project>) {
    return this.http.post<Project>(`${this.siteService.db}/api/content/projects`, project, {
      params: this.getParams()
    });
  }

  updateProject(id: string, project: Partial<Project>) {
    return this.http.put<any>(`${this.siteService.db}/api/content/projects/${id}`, project, {
      params: this.getParams()
    });
  }

  deleteProject(id: string) {
    return this.http.delete<any>(`${this.siteService.db}/api/content/projects/${id}`, {
      params: this.getParams()
    });
  }

  // ==========================================================
  // TEMPLATES (Form Designs)
  // ==========================================================

  getTemplates() {
    return this.http.get<BioTemplate[]>(`${this.siteService.db}/api/content/templates`, {
      params: this.getParams()
    });
  }

  saveTemplate(template: Partial<BioTemplate>) {
    return this.http.post<BioTemplate>(`${this.siteService.db}/api/content/templates`, template, {
      params: this.getParams()
    });
  }

  deleteTemplate(id: string) {
    return this.http.delete<any>(`${this.siteService.db}/api/content/templates/${id}`, {
      params: this.getParams()
    });
  }

  // ==========================================================
  // CHARACTER BIOS (New)
  // ==========================================================

  // Updated signature to accept sort AND project
  getBios(sort: string = 'name', projectId: string = 'all') {
    let params = this.getParams().set('sort', sort);

    // Only send 'project' param if it's not 'all'
    if (projectId && projectId !== 'all') {
      params = params.set('project', projectId);
    }

    return this.http.get<Bio[]>(`${this.siteService.db}/api/content/bios`, { params });
  }

  createBio(bio: Partial<Bio>) {
    return this.http.post<Bio>(`${this.siteService.db}/api/content/bios`, bio, {
      params: this.getParams()
    });
  }

  updateBio(id: string, bio: Partial<Bio>) {
    return this.http.put<any>(`${this.siteService.db}/api/content/bios/${id}`, bio, {
      params: this.getParams()
    });
  }

  deleteBio(id: string) {
    return this.http.delete<any>(`${this.siteService.db}/api/content/bios/${id}`, {
      params: this.getParams()
    });
  }

  // ==========================================================
  // GLOBAL VARS
  // ==========================================================

  getVars() {
    return this.http.get<Var[]>(`${this.siteService.db}/api/content/vars`, {
      params: this.getParams()
    });
  }

  createVar(variable: Partial<Var>) {
    return this.http.post<Var>(`${this.siteService.db}/api/content/vars`, variable, {
      params: this.getParams()
    });
  }

  updateVar(id: string, variable: Partial<Var>) {
    return this.http.put<any>(`${this.siteService.db}/api/content/vars/${id}`, variable, {
      params: this.getParams()
    });
  }

  deleteVar(id: string) {
    return this.http.delete<any>(`${this.siteService.db}/api/content/vars/${id}`, {
      params: this.getParams()
    });
  }

  // ==========================================================
  // TAGS
  // ==========================================================

  getTags() {
    return this.http.get<Tag[]>(`${this.siteService.db}/api/content/tags`, {
    });
  }

  createTag(tag: Partial<Tag>) {
    return this.http.post<Tag>(`${this.siteService.db}/api/content/tags`, tag, {
    });
  }

  updateTag(id: string, tag: Partial<Tag>) {
    return this.http.put<any>(`${this.siteService.db}/api/content/tags/${id}`, tag, {
    });
  }

  deleteTag(id: string) {
    return this.http.delete<any>(`${this.siteService.db}/api/content/tags/${id}`, {
    });
  }

  // ==========================================================
  // DASHBOARD STATS
  // ==========================================================

  getDashboardStats() {
    // Get the ID of the site we are currently viewing
    const currentGuildId = this.siteService.activeSite().guildId;

    let params = this.getParams()
      .set('guildId', currentGuildId); // <--- Add this line!

    return this.http.get<any>(`${this.siteService.db}/api/content/stats`, {
      params
    });
  }

  // ==========================================================
  // ROLES (For Permissions UI)
  // ==========================================================

  /**
   * Fetches ALL Guild Configurations (ID, Name, Roles) from the DB.
   * This replaces the old per-site fetch.
   */
  getGuilds() {
    return this.http.get<any[]>(`${this.siteService.db}/api/content/roles`);
  }

  // (Optional) You can keep or remove the old getRoles(id) if unused
  getRoles(guildId: string) {
    return this.http.get<any[]>(`${this.siteService.db}/api/content/roles/${guildId}`);
  }
}
