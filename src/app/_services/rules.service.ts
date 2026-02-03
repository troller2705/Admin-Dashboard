import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment'; // Check your env path
import { Rule } from '../_models/rule.model';
import { SiteContextService } from './site-context.service';

@Injectable({ providedIn: 'root' })
export class RulesService {
  private http = inject(HttpClient);
  private siteService = inject(SiteContextService);

  // Note: Rules are usually global (admin), but if you namespaced them, use siteService.db
  // Assuming rules are global administration tools:
  private apiUrl = `${this.siteService.db}/admin/rules`;

  getAll() {
    return this.http.get<Rule[]>(this.apiUrl);
  }

  save(rule: Partial<Rule>) {
    return this.http.post<Rule>(this.apiUrl, rule);
  }

  delete(name: string) {
    return this.http.delete(`${this.apiUrl}/${name}`);
  }
}
