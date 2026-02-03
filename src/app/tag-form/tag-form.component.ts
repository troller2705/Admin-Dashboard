import { Component, inject, input, output, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { Tag } from '../_models/tag.model';

@Component({
  selector: 'app-tag-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './tag-form.component.html',
  styleUrl: './tag-form.component.css',
})
export class TagFormComponent implements OnInit {
  private contentService = inject(ContentService);

  tag = input<Tag | null>(null);
  saved = output<void>();
  cancel = output<void>();

  formData: Partial<Tag> = { color: '#e0e0e0', text_color: '#000000', type: 'tool' };
  isSaving = signal(false);

  ngOnInit() {
    const t = this.tag();
    if (t) {
      this.formData = { ...t };
    }
  }

  save() {
    this.isSaving.set(true);
    const id = this.tag()?._id;

    const request = id
      ? this.contentService.updateTag(id, this.formData)
      : this.contentService.createTag(this.formData);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.saved.emit();
      },
      error: () => {
        this.isSaving.set(false);
        alert('Failed to save tag.');
      }
    });
  }
}
