import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { Bio } from '../_models/bio.model';
import { Project } from '../_models/project.model';
import { BioTemplate } from '../_models/template.model';

@Component({
  selector: 'app-bio-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './bio-form.component.html',
  styleUrls: ['./bio-form.component.css']
})
export class BioFormComponent implements OnInit {
  private contentService = inject(ContentService);

  bio = input<Bio | null>(null);
  saved = output<void>();
  cancel = output<void>();

  projects = signal<Project[]>([]);
  templates = signal<BioTemplate[]>([]);

  selectedTemplateId = '';
  currentTemplate: BioTemplate | undefined;

  // Form Data structure
  formData: any = {
    name: '',
    image: '',
    data: {} // Dynamic fields go here
  };

  isSaving = signal(false);

  ngOnInit() {
    // 1. Load Dependencies
    this.contentService.getProjects().subscribe(p => this.projects.set(p));
    this.contentService.getTemplates().subscribe(t => {
      this.templates.set(t);
      this.initForm();
    });
  }

  initForm() {
    const existing = this.bio();
    if (existing) {
      // Edit Mode
      this.formData = JSON.parse(JSON.stringify(existing));
      if (!this.formData.data) this.formData.data = {};

      if (existing.templateId) {
        this.selectedTemplateId = existing.templateId;
        this.onTemplateChange();
      }
    }
  }

  onTemplateChange() {
    this.currentTemplate = this.templates().find(t => t._id === this.selectedTemplateId);
  }

  save() {
    this.isSaving.set(true);

    // Merge Universal + Dynamic Data
    const payload = {
      ...this.formData,
      templateId: this.selectedTemplateId
    };

    const request = this.bio()?._id
      ? this.contentService.updateBio(this.bio()!._id, payload)
      : this.contentService.createBio(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saved.emit();
      },
      error: () => {
        this.isSaving.set(false);
        alert('Error saving character');
      }
    });
  }
}
