import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../_services/content.service';
import { SiteContextService } from '../_services/site-context.service';
import { Var } from '../_models/var.model';


@Component({
  selector: 'app-var-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './var-list.component.html',
  styleUrl: './var-list.component.css',
})
export class VarListComponent {
  private contentService = inject(ContentService);
  public siteService = inject(SiteContextService);

  vars = signal<Var[]>([]);
  isLoading = signal<boolean>(false);

  // Inline Editing State
  editingId = signal<string | null>(null);
  originalValue: Partial<Var> | null = null; // To revert changes if cancelled

  // New Var State
  newVar: Partial<Var> = { type: 'string', value: '' };

  constructor() {
    effect(() => {
      this.siteService.activeSite();
      this.loadVars();
    });
  }

  loadVars() {
    this.isLoading.set(true);
    this.contentService.getVars().subscribe({
      next: (data) => {
        this.vars.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  // --- ACTIONS ---

  createVar() {
    if (!this.newVar.key) return;

    this.contentService.createVar(this.newVar).subscribe(() => {
      this.newVar = { type: 'string', value: '' }; // Reset form
      this.loadVars(); // Reload list
    });
  }

  editVar(v: Var) {
    // 1. Cancel any previous edit
    this.cancelEdit();

    // 2. Store original state in case of cancel
    this.originalValue = { ...v };

    // 3. Enable edit mode for this row
    this.editingId.set(v._id);
  }

  saveVar(v: Var) {
    this.contentService.updateVar(v._id, v).subscribe(() => {
      this.editingId.set(null); // Exit edit mode
      this.originalValue = null;
    });
  }

  cancelEdit() {
    const currentId = this.editingId();
    if (currentId && this.originalValue) {
      // Find the item and revert its values
      const items = this.vars();
      const itemIndex = items.findIndex(i => i._id === currentId);
      if (itemIndex > -1) {
        items[itemIndex] = { ...items[itemIndex], ...this.originalValue } as Var;
        this.vars.set([...items]); // Trigger update
      }
    }
    this.editingId.set(null);
    this.originalValue = null;
  }

  deleteVar(v: Var) {
    if (!confirm(`Delete variable "${v.key}"?`)) return;

    this.contentService.deleteVar(v._id).subscribe(() => {
      this.loadVars();
    });
  }
}
