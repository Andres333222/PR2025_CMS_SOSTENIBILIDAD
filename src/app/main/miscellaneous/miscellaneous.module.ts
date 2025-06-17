import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CoreCommonModule } from '@core/common.module';

import { ErrorComponent } from 'app/main/miscellaneous/error/error.component';
import { NotAuthorizedComponent } from 'app/main/miscellaneous/not-authorized/not-authorized.component';

// routing
const routes: Routes = [
  {
    path: '',
    component: ErrorComponent,
    data: { animation: 'misc' }
  },
  {
    path: 'not-authorized',
    component: NotAuthorizedComponent,
    data: { animation: 'misc' }
  },
];

@NgModule({
  declarations: [ErrorComponent, NotAuthorizedComponent],
  imports: [CommonModule, RouterModule.forChild(routes), CoreCommonModule]
})
export class MiscellaneousModule {}
