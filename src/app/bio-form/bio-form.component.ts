import { Component, inject, input, output, signal, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { Bio } from '../_models/bio.model';
import { Project } from '../_models/project.model';
import { BioTemplate } from '../_models/template.model';
import { QuillEditorComponent } from 'ngx-quill';

@Component({
  selector: 'app-bio-form',
  imports: [CommonModule, FormsModule, QuillEditorComponent],
  templateUrl: './bio-form.component.html',
  styleUrls: ['./bio-form.component.css']
})
export class BioFormComponent implements OnInit {
  private contentService = inject(ContentService);

  // Inputs / Outputs
  bio = input<Bio | null>(null);
  saved = output<void>();
  cancel = output<void>();
  navigateTo = output<string>(); // <--- 1. NEW OUTPUT

  // Data Signals
  projects = signal<Project[]>([]);
  templates = signal<BioTemplate[]>([]);
  otherCharacters = signal<{id: string, name: string}[]>([]);

  selectedTemplateId = '';
  currentTemplate: BioTemplate | undefined;

  // Form Data
  formData: any = {
    name: '',
    image: '',
    data: {}
  };

  isSaving = signal(false);

  // 2. CONSTRUCTOR WITH EFFECT
  // This detects when the parent switches the 'bio' input
  constructor() {
    // This effect runs EVERY time the 'bio' input signal changes.
    // It will detect the switch from Char A -> Char B and re-run initForm.
    effect(() => {
      const currentBio = this.bio(); // Dependency registration

      // Only run init if we actually have a bio (prevents closing on null)
      if (currentBio) {
        this.initForm();
      }
    });
  }

  ngOnInit() {
    // Load static dependencies
    this.contentService.getProjects().subscribe(p => this.projects.set(p));
    this.contentService.getTemplates().subscribe(t => {
      this.templates.set(t);
      // initForm is called by the effect, so we don't need it here
    });
  }

  initForm() {
    const existing = this.bio();

    // A. Setup Form Data
    if (existing) {
      this.formData = JSON.parse(JSON.stringify(existing));
      if (!this.formData.data) this.formData.data = {};

      if (existing.templateId) {
        this.selectedTemplateId = existing.templateId;
        this.onTemplateChange();
      }
    } else {
      // Reset for new character
      this.formData = { name: '', image: '', data: {} };
      this.selectedTemplateId = '';
      this.currentTemplate = undefined;
    }

    // B. Refresh Relationship List (Exclude self)
    this.contentService.getBios().subscribe(bios => {
      const list = bios
        .filter(b => b._id !== existing?._id) // Don't link to yourself
        .map(b => ({ id: b._id, name: b.name }));
      this.otherCharacters.set(list);
    });
  }

  onTemplateChange() {
    this.currentTemplate = this.templates().find(t => t._id === this.selectedTemplateId);
  }

  save() {
    this.isSaving.set(true);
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

  // --- HELPERS ---

  quillConfig = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'header': 1 }, { 'header': 2 }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'color': [] }, { 'background': [] }],
      ['clean']
    ]
  };

  addTag(event: Event, key: string) {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();
    if (value) {
      if (!this.formData.data[key]) this.formData.data[key] = [];
      this.formData.data[key].push(value);
      input.value = '';
    }
  }

  removeTag(index: number, key: string) {
    if (this.formData.data[key]) {
      this.formData.data[key].splice(index, 1);
    }
  }

  // 3. FIXED NAVIGATION
  navigateToBio(id: string) {
    if(!id) return;
    // Emit the ID to the parent component
    this.navigateTo.emit(id);
  }
}
