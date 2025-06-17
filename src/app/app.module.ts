import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import 'hammerjs';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { ToastrModule } from 'ngx-toastr'; // For auth after login toast

import { CoreModule } from '@core/core.module';
import { CoreCommonModule } from '@core/common.module';
import { CoreSidebarModule, CoreThemeCustomizerModule } from '@core/components';

import { coreConfig } from 'app/app-config';

import { AppComponent } from 'app/app.component';
import { LayoutModule } from 'app/layout/layout.module';
import { AuthGuard } from './auth/helpers/auth.guards';
import { ErrorInterceptor, JwtInterceptor } from './auth/helpers';
import { RECAPTCHA_V3_SITE_KEY } from 'libs/ng-recaptcha';

import { environment } from '../environments/environment';

const appRoutes: Routes = [
  {
    path: 'configuracion',
    loadChildren: () => import('./main/config/config.module').then(m => m.ConfigModule),
    canActivate: [AuthGuard], 
  },
  {
    path: 'configuracion/usuarios',
    loadChildren: () => import('./main/config/usuarios/usuarios.component').then(m => m.UsuariosComponent),
    canActivate: [AuthGuard], 
    data:{ roles:['Administrador', 'GestorFuncional'] }
  },
  {
    path: 'configuracion/tematicas',
    loadChildren: () => import('./main/config/tematicas/tematicas.component').then(m => m.TematicasComponent),
    canActivate: [AuthGuard], 
    data:{ roles:['Administrador'] }
  },
  {
    path: 'configuracion/publicaciones',
    loadChildren: () => import('./main/config/publicaciones/publicaciones.component').then(m => m.PublicacionesComponent),
    canActivate: [AuthGuard], 
    data:{ roles:['Administrador', 'GestorContenido', 'GestorFuncional', 'Externo'] }
  },
  {
    path: 'configuracion/auditoria',
    loadChildren: () => import('./main/config/auditoria/auditoria.component').then(m => m.AuditoriaComponent),
    canActivate: [AuthGuard], 
    data:{ roles:['Administrador'] }
  },
  {
    path: 'login',
    loadChildren: () => import('./main/authentication/authentication.module').then(m => m.AuthenticationModule),
    pathMatch: 'full'
  },
  {
    path: '',
    redirectTo: '/configuracion/usuarios',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/pages/miscellaneous/error' //Error 404 - Page not found
  },
  {
    path: 'miscellaneous/not-authorized',
    loadChildren: () => import('./main/miscellaneous/miscellaneous.module').then(m => m.MiscellaneousModule),
    
  },
  {
    path: '**',
    loadChildren: () => import('./main/miscellaneous/miscellaneous.module').then(m => m.MiscellaneousModule),  
  }
];

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    RouterModule.forRoot(appRoutes, {
      scrollPositionRestoration: 'enabled',
      enableTracing: true,
    }),
    TranslateModule.forRoot(),

    //NgBootstrap
    NgbModule,
    ToastrModule.forRoot(),

    // Core modules
    CoreModule.forRoot(coreConfig),
    CoreCommonModule,
    CoreSidebarModule,
    CoreThemeCustomizerModule,

    // App modules
    LayoutModule,
  ],
  providers:[
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },
    {
      provide: RECAPTCHA_V3_SITE_KEY,
      useValue: environment.recaptcha.siteKey,
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
