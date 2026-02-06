import { Component, inject, signal, effect, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { SiteContextService } from '../_services/site-context.service';
import { Bio } from '../_models/bio.model';
import { Project } from '../_models/project.model';
import { BioTemplate } from '../_models/template.model'; // <--- Import Template Model
import { BioFormComponent } from '../bio-form/bio-form.component';

@Component({
  selector: 'app-bio-list',
  standalone: true, // explicit standalone is good practice
  imports: [CommonModule, BioFormComponent, FormsModule],
  templateUrl: './bio-list.component.html',
  styleUrl: './bio-list.component.css',
})
export class BioListComponent {
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  bios = signal<Bio[]>([]);
  projects = signal<Project[]>([]);
  templates = signal<BioTemplate[]>([]); // <--- NEW: Store templates here
  isLoading = signal<boolean>(false);

  showForm = signal<boolean>(false);
  selectedBio = signal<Bio | null>(null);

  // Track state
  currentSort = signal<string>('name');
  currentFilter = signal<string>('all');

  // Grouping Logic (Kept exactly as you had it)
  groupedBios = computed(() => {
    const allBios = this.bios();
    const allProjects = this.projects();

    // Create a map of Project ID -> Project Name
    const projectNames = new Map(allProjects.map(p => [p._id, p.name]));

    // Grouping
    const groups: { projectId: string, projectName: string, bios: Bio[] }[] = [];
    const unassigned: Bio[] = [];

    // Initialize groups based on existing Projects
    allProjects.forEach(p => {
        groups.push({ projectId: p._id, projectName: p.name, bios: [] });
    });

    // Sort bios into groups
    allBios.forEach(bio => {
      if (bio.projectId && projectNames.has(bio.projectId)) {
        const group = groups.find(g => g.projectId === bio.projectId);
        if (group) group.bios.push(bio);
      } else {
        unassigned.push(bio);
      }
    });

    // Remove empty groups
    const activeGroups = groups.filter(g => g.bios.length > 0);

    // Add Unassigned at the end if any exist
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

    // 1. Fetch Projects
    this.contentService.getProjects().subscribe(projs => {
      this.projects.set(projs);

      // 2. NEW: Fetch Templates (so we know what "Monster" is)
      this.contentService.getTemplates().subscribe(temps => {
        this.templates.set(temps);

        // 3. Fetch Bios (using your sort/filter signals)
        this.contentService.getBios(this.currentSort(), this.currentFilter()).subscribe(bios => {
          this.bios.set(bios);
          this.isLoading.set(false);
        });
      });
    });
  }

  // --- NEW HELPER FOR HTML ---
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

  deleteBio(bio: Bio) {
    if (!confirm(`Delete "${bio.name}"?`)) return;
    this.contentService.deleteBio(bio._id).subscribe(() => this.loadData());
  }

  onSaved() {
    this.showForm.set(false);
    this.loadData();
  }
}
