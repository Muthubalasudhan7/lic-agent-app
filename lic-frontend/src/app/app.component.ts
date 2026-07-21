// src/app/app.component.ts
import { Component }      from '@angular/core';
import { RouterOutlet }   from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector:    'app-root',
  standalone:  true,
  imports:     [RouterOutlet, TranslateModule],
  template:    `<router-outlet />`,
})
export class AppComponent {
  constructor(private translate: TranslateService) {
    translate.addLangs(['en', 'ta']);
    translate.setDefaultLang('en');
    // Use browser language or fallback to English
    const browserLang = translate.getBrowserLang();
    translate.use(browserLang?.match(/en|ta/) ? browserLang : 'en');
  }
}
