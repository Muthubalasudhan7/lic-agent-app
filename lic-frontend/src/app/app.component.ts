// src/app/app.component.ts
import { Component }        from '@angular/core';
import { RouterOutlet }     from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector:   'app-root',
  standalone: true,
  imports:    [RouterOutlet, TranslateModule],
  template:   `<router-outlet />`,
})
export class AppComponent {
  constructor(private translate: TranslateService) {
    translate.addLangs(['en', 'ta']);
    translate.setDefaultLang('en');

    // Restore the user's saved language, else browser language, else English.
    const saved = localStorage.getItem('lic_lang');
    const browser = translate.getBrowserLang();
    const lang = saved ?? (browser?.match(/en|ta/) ? browser : 'en');
    translate.use(lang);
    document.documentElement.lang = lang;
  }
}
