import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UserListComponent } from './user-list/user-list.component';
import { ProjectListComponent } from './project-list/project-list.component';
import { BioListComponent } from './bio-list/bio-list.component';
import { VarListComponent } from './var-list/var-list.component';
import { TagListComponent } from './tag-list/tag-list.component';
import { RulesComponent } from './rules/rules.component';

import { LoginComponent } from './login/login.component';
import { AuthCallbackComponent } from './auth-callback/auth-callback.component';

import { authGuard } from './_guards/auth.guard';
import { ruleGuard } from './_guards/rule.guard';
import { FormDesignerComponent } from './form-designer/form-designer.component';

export const routes: Routes = [
  // Public Routes
  { path: 'login', component: LoginComponent },
  { path: 'auth/callback', component: AuthCallbackComponent },

  // Protected Routes (Guarded)
  {
    path: '',
    canActivate: [authGuard], // 1. First, check if they are logged in at all
    children: [

      // Basic Access (Just needs login)
      { path: 'dashboard', component: DashboardComponent },

      // High Security (Needs specific DB Rules)
      {
        path: 'users',
        component: UserListComponent,
        canActivate: [ruleGuard],       // 2. Then check permissions
        data: { rule: 'staffNetwork' }   // 3. Must match a Rule Name in your DB
      },
      {
        path: 'rules',
        component: RulesComponent,
        canActivate: [ruleGuard],
        data: { rule: 'superAdmin' }    // Example: Only Super Admins can touch rules
      },

      // Content Editors (Maybe a different rule?)
      {
        path: 'projects',
        component: ProjectListComponent,
        canActivate: [ruleGuard],
        data: { rule: 'staffNetwork' }
      },
      {
        path: 'bios',
        component: BioListComponent,
        canActivate: [ruleGuard],
        data: { rule: 'staffNetwork' }
      },
      {
        path: 'vars',
        component: VarListComponent,
        canActivate: [ruleGuard],
        data: { rule: 'staffNetwork' }
      },
      {
        path: 'tags',
        component: TagListComponent,
        canActivate: [ruleGuard],
        data: { rule: 'staffNetwork' }
      },
      {
        path: 'templates',
        component: FormDesignerComponent,
        canActivate: [ruleGuard],
        data: { rule: 'staffNetwork' }
      },
    ]
  },

  // Fallback
  { path: '**', redirectTo: 'dashboard' }
];
