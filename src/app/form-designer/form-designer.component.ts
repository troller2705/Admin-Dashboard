import { Component, inject, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragEnd } from '@angular/cdk/drag-drop';
import { ContentService } from '../_services/content.service';
import { BioTemplate, FormField } from '../_models/template.model';

@Component({
  selector: 'app-form-designer',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './form-designer.component.html',
  styleUrls: ['./form-designer.component.css']
})
export class FormDesignerComponent {
  private contentService = inject(ContentService);

  @ViewChild('configModal') configModal!: ElementRef<HTMLDialogElement>;

  // Default "Stamps" when you click add
  tools: FormField[] = [
    { id: '', type: 'text', label: 'Text Input', key: 'txt', required: false, x: 0, y: 0, width: 200, height: 60, zIndex: 1 },
    { id: '', type: 'textarea', label: 'Long Text', key: 'desc', required: false, x: 0, y: 0, width: 400, height: 150, zIndex: 1 },
    { id: '', type: 'image', label: 'Image Box', key: 'img', required: false, x: 0, y: 0, width: 150, height: 200, zIndex: 1 },
    { id: '', type: 'number', label: 'Stat', key: 'num', required: false, x: 0, y: 0, width: 100, height: 60, zIndex: 1 },
    { id: '', type: 'header', label: 'Header', key: 'head', required: false, x: 0, y: 0, width: 300, height: 40, zIndex: 1 },
    { id: '', type: 'richtext', label: 'Rich Text', key: 'richtxt', required: false, x: 0, y: 0, width: 400, height: 300, zIndex: 1 },
    { id: '', type: 'tags', label: 'Tags', key: 'tags', required: false, x: 0, y: 0, width: 250, height: 100, zIndex: 1 },
    { id: '', type: 'slider', label: 'Slider', key: 'slider', required: false, x: 0, y: 0, width: 300, height: 60, zIndex: 1, minLabel: 'Low', maxLabel: 'High' },
    { id: '', type: 'relationship', label: 'Relationship', key: 'rel', required: false, x: 0, y: 0, width: 250, height: 60, zIndex: 1 },
    { id: '', type: 'age_calc', label: 'Age Calculator', key: 'age', required: false, x: 0, y: 0, width: 250, height: 60, zIndex: 1, currentYear: 2024 },
  ];

  currentTemplate: Partial<BioTemplate> = { name: 'New Free Layout', fields: [] };
  savedTemplates = signal<BioTemplate[]>([]);

  selectedField: FormField | null = null;

  // Resize State
  isResizing = false;
  resizeStart = { x: 0, y: 0, w: 0, h: 0 };
  resizeTarget: FormField | null = null;

  constructor() {
    this.loadTemplates();
    // Global mouse listener for resizing
    window.addEventListener('mousemove', this.onResizeMove.bind(this));
    window.addEventListener('mouseup', this.onResizeEnd.bind(this));
  }

  loadTemplates() {
    this.contentService.getTemplates().subscribe(t => this.savedTemplates.set(t));
  }

  addTool(tool: FormField) {
    const newField = JSON.parse(JSON.stringify(tool));
    newField.id = Date.now().toString();
    newField.key = newField.type + '_' + Math.floor(Math.random() * 1000);

    // Add to center of visible area (approx) or offset slightly
    newField.x = 50 + (this.currentTemplate.fields?.length || 0) * 20;
    newField.y = 50 + (this.currentTemplate.fields?.length || 0) * 20;

    this.currentTemplate.fields?.push(newField);
  }

  // --- DRAG LOGIC (ROBUST FIX) ---
  onDragEnd(event: CdkDragEnd, field: FormField) {
    const element = event.source.element.nativeElement;
    const parent = element.parentElement; // The .design-canvas

    if (parent) {
      // 1. Get exact visual positions
      const elementRect = element.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();

      // 2. Calculate X/Y relative to the canvas top-left
      // We subtract the parent's position (plus border/scroll if needed) from the element's position
      let newX = elementRect.left - parentRect.left + parent.scrollLeft;
      let newY = elementRect.top - parentRect.top + parent.scrollTop;

      // 3. (Optional) Snap to Grid (10px) for cleaner alignment
      newX = Math.round(newX / 10) * 10;
      newY = Math.round(newY / 10) * 10;

      // 4. CLAMP: Prevent negative values (off-canvas top/left)
      newX = Math.max(0, newX);
      newY = Math.max(0, newY);

      // 5. Update Model
      field.x = newX;
      field.y = newY;

      // 6. CRITICAL: Reset the drag transform so standard CSS 'left/top' takes over
      element.style.transform = 'none';
      // Also notify CDK that we manually reset the transform to prevent internal state desync
      event.source.reset();
    }
  }

  // --- RESIZE LOGIC ---
  startResize(event: MouseEvent, field: FormField) {
    event.stopPropagation(); // Don't trigger drag
    event.preventDefault();
    this.isResizing = true;
    this.resizeTarget = field;
    this.resizeStart = {
      x: event.clientX,
      y: event.clientY,
      w: field.width,
      h: field.height
    };
  }

  onResizeMove(event: MouseEvent) {
    if (!this.isResizing || !this.resizeTarget) return;

    const dx = event.clientX - this.resizeStart.x;
    const dy = event.clientY - this.resizeStart.y;

    // Enforce min size
    this.resizeTarget.width = Math.max(50, this.resizeStart.w + dx);
    this.resizeTarget.height = Math.max(30, this.resizeStart.h + dy);
  }

  onResizeEnd() {
    this.isResizing = false;
    this.resizeTarget = null;
  }

  // --- MISC ---
  openConfig(field: FormField) {
    this.selectedField = field;
    this.configModal.nativeElement.showModal();
  }

  removeField(index: number) {
    this.currentTemplate.fields?.splice(index, 1);
  }

  load(t: BioTemplate) {
    this.currentTemplate = JSON.parse(JSON.stringify(t));
    // Migration: ensure x/y exist
    this.currentTemplate.fields?.forEach((f, i) => {
      if (f.x === undefined) { f.x = 20; f.y = i * 60; f.width = 200; f.height = 50; }
    });
  }

  save() {
    if(!this.currentTemplate.name) return;
    this.contentService.saveTemplate(this.currentTemplate).subscribe(() => {
      alert('Saved!');
      this.loadTemplates();
    });
  }

  deleteTemplate(id: string) {
    this.contentService.deleteTemplate(id).subscribe(() => this.loadTemplates());
  }

  // --- SMART ADDITIONS ---

  duplicateField(field: FormField) {
    const clone = JSON.parse(JSON.stringify(field));
    clone.id = Date.now().toString();
    clone.key = clone.key + '_copy'; // Prevent key collision
    clone.label = clone.label + ' (Copy)';

    // Offset slightly so user sees it
    clone.x += 20;
    clone.y += 20;

    // Bring to top
    clone.zIndex = (this.getMaxZIndex() || 0) + 1;

    this.currentTemplate.fields?.push(clone);
  }

  changeLayer(field: FormField, direction: number) {
    const current = field.zIndex || 1;
    const newIndex = current + direction;
    // Don't go below 0
    field.zIndex = Math.max(0, newIndex);
  }

  // Helper to find top layer
  private getMaxZIndex(): number {
    return Math.max(0, ...this.currentTemplate.fields!.map(f => f.zIndex || 0));
  }

  // Helper to convert "Hero, Villain" -> ['Hero', 'Villain']
  updateOptions(csv: string) {
    if (this.selectedField) {
      this.selectedField.options = csv.split(',').map(s => s.trim()).filter(s => s.length > 0);
    }
  }
}
