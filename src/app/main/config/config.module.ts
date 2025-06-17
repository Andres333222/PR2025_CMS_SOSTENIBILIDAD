import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { CoreCommonModule } from '@core/common.module';
import { QuillModule } from 'ngx-quill';
import { NgbDatepickerModule, NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { TematicasComponent } from './tematicas/tematicas.component';
import { PublicacionesComponent } from './publicaciones/publicaciones.component';
import { AuditoriaComponent } from './auditoria/auditoria.component';
import { AuthGuard } from '../../auth/helpers/auth.guards';

const routes = [
  {
    path: 'usuarios',
    component: UsuariosComponent,
    data: { animation: 'usuarios', roles:['Administrador', 'GestorFuncional']  },
    canActivate: [AuthGuard], 
  },
  {
    path: 'tematicas',
    component: TematicasComponent,
    data: { animation: 'tematicas' , roles:['Administrador'] },
    canActivate: [AuthGuard], 
  },
  {
    path: 'publicaciones',
    component: PublicacionesComponent,
    data: { animation: 'publicaciones', roles:['Administrador', 'GestorContenido', 'GestorFuncional', 'Externo']  },
  },
  {
    path: 'auditoria',
    component: AuditoriaComponent,
    data: { animation: 'publicaciones', roles:['Administrador']  },
  },
]

@NgModule({
  declarations: [
    UsuariosComponent,
    TematicasComponent,
    PublicacionesComponent,
    AuditoriaComponent
  ],
  imports: [
    RouterModule.forChild(routes), 
    ContentHeaderModule, 
    CoreCommonModule,
    NgxDatatableModule,
    NgbTypeaheadModule,
    QuillModule.forRoot(),
    NgbDatepickerModule
  ]
})
export class ConfigModule { }
