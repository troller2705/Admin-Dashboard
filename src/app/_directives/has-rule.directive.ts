import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { AuthService } from '../_services/auth.service';

@Directive({
  selector: '[hasRule]',
  standalone: true
})
export class HasRuleDirective {
  private auth = inject(AuthService);
  private templateRef = inject(TemplateRef<any>);
  private viewContainer = inject(ViewContainerRef);

  private ruleName = '';

  constructor() {
    // Re-run whenever the auth signals change
    effect(() => {
      // We read the signal to register the dependency
      this.auth.permissions();
      this.updateView();
    });
  }

  @Input() set hasRule(rule: string) {
    this.ruleName = rule;
    this.updateView();
  }

  private updateView() {
    // 1. Check if user has permission
    const hasPermission = this.auth.hasPermission(this.ruleName);

    if (hasPermission) {
      // 2. CRITICAL FIX: Only create the view if it doesn't exist yet!
      if (this.viewContainer.length === 0) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    } else {
      // 3. If no permission, clear it
      this.viewContainer.clear();
    }
  }
}
