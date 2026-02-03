import { Directive, ElementRef, Output, EventEmitter, HostListener } from '@angular/core';

@Directive({
  selector: '[appClickOutside]',
  standalone: true // <--- 1. REQUIRED for your component to import it
})
export class ClickOutsideDirective {
  // 2. RENAME this to match the selector so (appClickOutside) works in HTML
  @Output() appClickOutside = new EventEmitter<void>();

  constructor(private elementRef: ElementRef) { }

  @HostListener('document:click', ['$event.target'])
  public onClick(target: any): void {
    // 3. USE 'any' to allow clicking SVG icons without crashing
    if (!target) return;

    const clickedInside = this.elementRef.nativeElement.contains(target);

    // Only emit if the click was ACTUALLY outside
    if (!clickedInside) {
      this.appClickOutside.emit();
    }
  }
}
