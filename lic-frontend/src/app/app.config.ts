// src/app/app.config.ts
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors }      from '@angular/common/http';
import { provideAnimationsAsync }                   from '@angular/platform-browser/animations/async';
import { TranslateModule, TranslateLoader }         from '@ngx-translate/core';
import { TranslateHttpLoader }                      from '@ngx-translate/http-loader';
import { HttpClient }                               from '@angular/common/http';

import { routes }          from './app.routes';
import { jwtInterceptor }  from './core/interceptors/jwt.interceptor';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideAnimationsAsync(),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'en',
        loader: {
          provide:    TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps:       [HttpClient],
        },
      })
    ),
  ],
};
