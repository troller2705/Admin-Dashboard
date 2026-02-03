import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { Bio } from '../_models/bio.model';
import { Project } from '../_models/project.model'; // Import Project

@Component({
  selector: 'app-bio-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './bio-form.component.html',
  styleUrl: './bio-form.component.css',
})
export class BioFormComponent implements OnInit {
  private contentService = inject(ContentService);

  bio = input<Bio | null>(null);
  saved = output<void>();
  cancel = output<void>();

  // State
  projects = signal<Project[]>([]); // To populate dropdown
  formData: Partial<Bio> = {};
  isSaving = signal(false);

  ngOnInit() {
    // 1. Load Projects for the dropdown
    this.contentService.getProjects().subscribe(projs => {
      this.projects.set(projs);
    });

    // 2. Load Bio Data
    const b = this.bio();
    if (b) {
      this.formData = { ...b };
    }
  }

  save() {
    this.isSaving.set(true);
    const id = this.bio()?._id;

    const payload = {
      projectId: this.formData.projectId || '', // Send the ID
      name: this.formData.name || '',
      nickname: this.formData.nickname || '',
      age: this.formData.age || '',
      description: this.formData.description || '',
      likes: this.formData.likes || '',
      dislikes: this.formData.dislikes || '',
      relationship: this.formData.relationship || '',
      image: this.formData.image || '',
      headshot: this.formData.headshot || ''
    };

    const request = id
      ? this.contentService.updateBio(id, payload)
      : this.contentService.createBio(payload);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saved.emit();
      },
      error: () => {
        this.isSaving.set(false);
        alert('Failed to save character.');
      }
    });
  }
}
