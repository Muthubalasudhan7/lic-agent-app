// src/app/shared/layout/shell.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule }        from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule }     from '@ngx-translate/core';
import { MatToolbarModule }    from '@angular/material/toolbar';
import { MatSidenavModule }    from '@angular/material/sidenav';
import { MatListModule }       from '@angular/material/list';
import { MatIconModule }       from '@angular/material/icon';
import { MatButtonModule }     from '@angular/material/button';
import { MatMenuModule }       from '@angular/material/menu';
import { LanguageToggleComponent } from '../language-toggle/language-toggle.component';
import { AuthService }         from '../../core/services/auth.service';

/**
 * Authenticated app frame: top toolbar (brand, language toggle, user menu)
 * plus a side navigation. Feature pages render in the <router-outlet>.
 */
@Component({
  selector:   'app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive, TranslateModule,
    MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule,
    MatButtonModule, MatMenuModule, LanguageToggleComponent,
  ],
  templateUrl: './shell.component.html',
  styleUrls:   ['./shell.component.scss'],
})
export class ShellComponent {
  private auth = inject(AuthService);

  user = this.auth.getUser();
  sidenavOpen = signal(true);

  nav = [
    { link: '/dashboard', icon: 'dashboard',   labelKey: 'NAV.DASHBOARD', disabled: false },
    { link: '/customers', icon: 'group',        labelKey: 'NAV.CUSTOMERS', disabled: false },
    { link: '/reports',   icon: 'assessment',   labelKey: 'NAV.REPORTS',   disabled: true  },
  ];

  toggleSidenav() { this.sidenavOpen.update(v => !v); }
  logout()        { this.auth.logout(); }
}
