import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentService } from '../_services/content.service';
import { SiteContextService } from '../_services/site-context.service';
import { Tag } from '../_models/tag.model';
import { TagFormComponent } from '../tag-form/tag-form.component';


@Component({
  selector: 'app-tag-list',
  imports: [CommonModule, TagFormComponent],
  templateUrl: './tag-list.component.html',
  styleUrl: './tag-list.component.css',
})
export class TagListComponent {
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  tags = signal<Tag[]>([]);
  isLoading = signal<boolean>(false);
  showForm = signal<boolean>(false);
  selectedTag = signal<Tag | null>(null);

  constructor() {
    effect(() => {
      this.siteService.activeSite();
      this.loadTags();
    });
  }

  loadTags() {
    this.isLoading.set(true);
    this.contentService.getTags().subscribe({
      next: (data) => {
        this.tags.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  createNew() {
    this.selectedTag.set(null);
    this.showForm.set(true);
  }

  editTag(tag: Tag) {
    this.selectedTag.set(tag);
    this.showForm.set(true);
  }

  deleteTag(tag: Tag) {
    if (!confirm(`Delete tag "${tag.name}"?`)) return;
    this.contentService.deleteTag(tag._id).subscribe(() => this.loadTags());
  }

  onSaved() {
    this.showForm.set(false);
    this.loadTags();
  }
}
