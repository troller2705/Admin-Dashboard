import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentService } from '../_services/content.service';
import { SiteContextService } from '../_services/site-context.service';
import { Project } from '../_models/project.model';
import { ProjectFormComponent } from '../project-form/project-form.component';

@Component({
  selector: 'app-project-list',
  imports: [CommonModule, ProjectFormComponent],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css',
})
export class ProjectListComponent {
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  projects = signal<Project[]>([]);
  isLoading = signal<boolean>(false);

  // Form State
  showForm = signal<boolean>(false);
  selectedProject = signal<Project | null>(null);

  constructor() {
    effect(() => {
      this.siteService.activeSite();
      this.loadProjects();
    });
  }

  loadProjects() {
    this.isLoading.set(true);
    this.contentService.getProjects().subscribe({
      next: (data) => {
        this.projects.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  createNew() {
    this.selectedProject.set(null); // Clear previous selection
    this.showForm.set(true);        // Switch to Form Mode
  }

  editProject(project: Project) {
    this.selectedProject.set(project);
    this.showForm.set(true);
  }

  deleteProject(project: Project) {
    if (!confirm(`Delete "${project.name}"?`)) return;

    this.contentService.deleteProject(project._id).subscribe(() => {
      this.loadProjects(); // Refresh list after delete
    });
  }

  onSaved() {
    this.showForm.set(false); // Hide form
    this.loadProjects();      // Refresh list to show new/updated item
  }
}
