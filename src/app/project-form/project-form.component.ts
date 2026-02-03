import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { Project } from '../_models/project.model';

@Component({
  selector: 'app-project-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './project-form.component.html',
  styleUrl: './project-form.component.css',
})
export class ProjectFormComponent implements OnInit {
  private contentService = inject(ContentService);

  project = input<Project | null>(null);
  saved = output<void>();
  cancel = output<void>();

  formData: Partial<Project> = {};
  tagInput = '';
  isSaving = signal(false);

  // Local state for managing the list of images
  // We use an object {url: string} so ngModel works smoothly inside the loop
  pictureInputs: { url: string }[] = [];

  ngOnInit() {
    const p = this.project();
    if (p) {
      this.formData = { ...p };

      // 1. Load Tags
      if (p.tags && Array.isArray(p.tags)) {
        this.tagInput = p.tags.map((t: any) => t.key || t).join(', ');
      }

      // 2. Load Pictures into local state
      if (p.pictures && Array.isArray(p.pictures)) {
        this.pictureInputs = p.pictures.map(url => ({ url }));
      } else {
        // Start with one empty slot if none exist
        this.pictureInputs = [{ url: '' }];
      }
    } else {
      // New Project: Start with one empty slot
      this.pictureInputs = [{ url: '' }];
    }
  }

  addPicture() {
    this.pictureInputs.push({ url: '' });
  }

  removePicture(index: number) {
    this.pictureInputs.splice(index, 1);
  }

  // Called when input changes, though we process everything on save anyway
  updatePictureArray() {
    // Optional: You could do validation here if needed
  }

  save() {
    this.isSaving.set(true);

    // Process Tags
    const tagsArray = this.tagInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    // Process Pictures: Extract URLs and remove empty ones
    const finalPictures = this.pictureInputs
      .map(p => p.url.trim())
      .filter(url => url.length > 0);

    const payload = {
      ...this.formData,
      tags: tagsArray as any,
      pictures: finalPictures
    };

    const id = this.project()?._id;

    const request = id
      ? this.contentService.updateProject(id, payload)
      : this.contentService.createProject(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saved.emit();
      },
      error: (err) => {
        console.error('Save failed', err);
        this.isSaving.set(false);
        alert('Failed to save project.');
      }
    });
  }
}
