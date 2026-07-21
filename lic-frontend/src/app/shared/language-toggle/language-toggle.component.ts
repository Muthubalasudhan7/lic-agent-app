// src/app/shared/language-toggle/language-toggle.component.ts
import { Component, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule }   from '@angular/material/icon';

/**
 * Toggles the app language between English and Tamil.
 * The choice persists to localStorage['lic_lang'] and is restored on app init
 * (see AppComponent). The button always shows the OTHER language's name.
 */
@Component({
  selector:   'app-language-toggle',
  standalone: true,
  imports:    [TranslateModule, MatButtonModule, MatIconModule],
  template: `
    <button mat-stroked-button type="button" class="lang-btn" (click)="toggle()">
      <mat-icon>translate</mat-icon>
      <span>{{ 'COMMON.LANGUAGE' | translate }}</span>
    </button>
  `,
  styles: [`
    .lang-btn { font-weight: 600; gap: 6px; }
    .lang-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `],
})
export class LanguageToggleComponent {
  private translate = inject(TranslateService);

  toggle(): void {
    const next = this.translate.currentLang === 'ta' ? 'en' : 'ta';
    this.translate.use(next);
    localStorage.setItem('lic_lang', next);
    document.documentElement.lang = next;
  }
}
