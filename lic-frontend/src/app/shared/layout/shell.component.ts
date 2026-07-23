// src/app/shared/layout/shell.component.ts
import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule }        from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { filter } from 'rxjs';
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
export class ShellComponent implements OnInit, OnDestroy {
  private auth   = inject(AuthService);
  private bp     = inject(BreakpointObserver);
  private router = inject(Router);

  user = this.auth.getUser();
  sidenavOpen = signal(true);
  isMobile = signal(false);
  private sub?: { unsubscribe(): void };
  private navSub?: { unsubscribe(): void };

  nav = [
    { link: '/dashboard', icon: 'dashboard',       labelKey: 'NAV.DASHBOARD', disabled: false },
    { link: '/customers', icon: 'group',           labelKey: 'NAV.CUSTOMERS', disabled: false },
    { link: '/leads',     icon: 'campaign',         labelKey: 'NAV.LEADS',     disabled: false },
  ];

  ngOnInit(): void {
    // Collapse to an overlay drawer on narrow screens.
    this.sub = this.bp.observe('(max-width: 900px)').subscribe(res => {
      this.isMobile.set(res.matches);
      this.sidenavOpen.set(!res.matches);
    });
    // On mobile, auto-close the drawer after navigating.
    this.navSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => { if (this.isMobile()) this.sidenavOpen.set(false); });
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); this.navSub?.unsubscribe(); }

  toggleSidenav() { this.sidenavOpen.update(v => !v); }
  logout()        { this.auth.logout(); }
}
