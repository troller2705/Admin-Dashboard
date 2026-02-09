import { Component, inject, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { SiteContextService } from '../_services/site-context.service';
import { Bio } from '../_models/bio.model';
import { Project } from '../_models/project.model';
import { BioTemplate } from '../_models/template.model';
import { BioFormComponent } from '../bio-form/bio-form.component';

@Component({
  selector: 'app-bio-list',
  standalone: true,
  imports: [CommonModule, BioFormComponent, FormsModule],
  templateUrl: './bio-list.component.html',
  styleUrl: './bio-list.component.css',
})
export class BioListComponent {
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  bios = signal<Bio[]>([]);
  projects = signal<Project[]>([]);
  templates = signal<BioTemplate[]>([]);
  isLoading = signal<boolean>(false);

  showForm = signal<boolean>(false);
  selectedBio = signal<Bio | null>(null);

  // Track state
  currentSort = signal<string>('name');
  currentFilter = signal<string>('all');

  // ... (GroupedBios logic remains exactly the same) ...
  groupedBios = computed(() => {
    // Your existing grouping logic...
    const allBios = this.bios();
    const allProjects = this.projects();
    const projectNames = new Map(allProjects.map(p => [p._id, p.name]));
    const groups: { projectId: string, projectName: string, bios: Bio[] }[] = [];
    const unassigned: Bio[] = [];

    allProjects.forEach(p => {
        groups.push({ projectId: p._id, projectName: p.name, bios: [] });
    });

    allBios.forEach(bio => {
      if (bio.projectId && projectNames.has(bio.projectId)) {
        const group = groups.find(g => g.projectId === bio.projectId);
        if (group) group.bios.push(bio);
      } else {
        unassigned.push(bio);
      }
    });

    const activeGroups = groups.filter(g => g.bios.length > 0);
    if (unassigned.length > 0) {
      activeGroups.push({ projectId: 'none', projectName: 'Unassigned / General', bios: unassigned });
    }
    return activeGroups;
  });

  constructor() {
    effect(() => {
      this.siteService.activeSite();
      this.loadData();
    });
  }

  loadData() {
    this.isLoading.set(true);
    this.contentService.getProjects().subscribe(projs => {
      this.projects.set(projs);
      this.contentService.getTemplates().subscribe(temps => {
        this.templates.set(temps);
        this.contentService.getBios(this.currentSort(), this.currentFilter()).subscribe(bios => {
          this.bios.set(bios);
          this.isLoading.set(false);
        });
      });
    });
  }

  getTemplateName(id?: string): string {
    if (!id) return 'Unknown Type';
    const t = this.templates().find(x => x._id === id);
    return t ? t.name : 'Unknown Type';
  }

  onSortChange(newSort: string) {
    this.currentSort.set(newSort);
    this.loadData();
  }

  onFilterChange(newFilter: string) {
    this.currentFilter.set(newFilter);
    this.loadData();
  }

  createNew() {
    this.selectedBio.set(null);
    this.showForm.set(true);
  }

  editBio(bio: Bio) {
    this.selectedBio.set(bio);
    this.showForm.set(true);
  }

  // --- NEW: Handle switching from inside the form ---
  onSwitchBio(id: string) {
    // 1. Find the target character in the existing list
    const targetBio = this.bios().find(b => b._id === id);

    if (targetBio) {
      console.log('Switching to:', targetBio.name); // Debug log

      // 2. FORCE UPDATE the signal
      // We do NOT toggle showForm here. We just swap the data.
      this.selectedBio.set(targetBio);

      // 3. OPTIONAL: Ensure form is visible (just in case)
      if (!this.showForm()) {
        this.showForm.set(true);
      }
    } else {
      console.warn('Could not find bio with ID:', id);
    }
  }

  deleteBio(bio: Bio) {
    if (!confirm(`Delete "${bio.name}"?`)) return;
    this.contentService.deleteBio(bio._id).subscribe(() => this.loadData());
  }

  onSaved() {
    this.showForm.set(false);
    this.loadData();
  }
}
