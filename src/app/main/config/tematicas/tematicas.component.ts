import { Component, OnInit, ViewChild } from '@angular/core';
import { Router} from '@angular/router';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'; 
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { ThemeService } from '../../../../@core/services/theme.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';


@Component({
  selector: 'app-tematicas',
  templateUrl: './tematicas.component.html',
  styleUrls: ['./tematicas.component.scss']
})
export class TematicasComponent implements OnInit {

  public contentHeader: object
  reorderable: boolean = true;
  loadingIndicator: boolean = true;
  basicSelectedOption: number = 10;
  limitPagination: number= 10;
  offsetPagination: number = 1; 
  lblComboTodos = "-- TODOS --";
  totalElements: number = 0;  
  tematicasFilter: any;
  tematicasList : [];
  public themeForm: any;
  public loading = false;

  constructor(private _router: Router 
    , private modalService: NgbModal
    , private themeService: ThemeService
    , private toastr: ToastrService
    , private formBuilder: FormBuilder,
  ) {
    this.tematicasList = [];
    this.tematicasFilter = {
      name: "",
      isActive: "",
      limit : this.limitPagination,
      offset  : this.offsetPagination - 1,
      sortBy : "name",
      orderBy: "asc"
    }; 
  }

  @ViewChild('table') table!: DatatableComponent;

  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Gestión de temáticas / categorías',
      actionButton: false,
      breadcrumb: {
        type: '',
        links: [
          {
            name: 'Configuración',
            isLink: false
          },
          {
            name: 'Temáticas',
            isLink: true,
            link: '/configuracion/tematicas'
          },
        ]
      }
    }
    this.list();  
    this.themeForm = this.crearForm();
  }

  
  filterList(){
    this.totalElements = 0;
    this.loadingIndicator = true;
    this.tematicasFilter.offset  = 0;
    this.list();
  }

  list() {
  
    this.themeService.getAll(this.tematicasFilter)
      .subscribe((response  ) => {
        this.tematicasList = response.rows;
        this.totalElements = response.total;

        this.loadingIndicator = false;
      });
  }
  getCurrentPage(){
    return this.table.bodyComponent._offset + 1
  }
  
  handlePageChange (event: any, limit): void {
    this.totalElements = 0;
    this.loadingIndicator = true;
    this.tematicasFilter.offset = event != null ? (event.page - 1) *  limit: this.offsetPagination * limit;
    this.tematicasFilter.limit = limit;
    this.list();

  }
  onSort(event){
  
    if(event.sorts != null &&  event.sorts[0] != null){
      this.loadingIndicator = true;
      let sortInfo = event.sorts[0];
      this.tematicasFilter.sortBy = sortInfo.prop;
      this.tematicasFilter.orderBy = sortInfo.dir;
      this.list();

    }
 
  }

  crearForm() {

    return this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      id: [0],
      isActive: [true, Validators.required],
    });

  }

  openModalRegister(id, modalRegister) {
    if (id != 0) {
      this.getTheme(id);
    }
    this.modalService.open(modalRegister, {
      centered: true,
      size: 'lg',
      backdrop : 'static',
      keyboard : false
    });
  }
  changeStatus(id, status){
    Swal.fire({
      title: `¿Está seguro que desea ${status ? 'Activar': 'Inactivar'} la Temática?`,
      text: '',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Si',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.value) {
        this.themeService.changeStatus(id, status)
          .subscribe((response  ) => {
            this.toastr.success(`La Temática se ha ${status ? 'activado': 'inactivado'} con éxito`, 'Cambio de estado de Temática'); 
            this.list();
          },
          (error: HttpErrorResponse) => {
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el cambio de estado de la Temática.',
              'error'
            )
          });
      }  
    })
  }

  saveTheme() {
    this.themeForm.markAllAsTouched();
    if (this.themeForm.valid) {
      this.loading = true;
      let objTheme = this.themeForm.value; 
      if (objTheme.id == 0) {
         
        this.themeService.save(objTheme)
          .subscribe((response) => {
            this.toastr.success('La Temática se ha registrado con éxito.', 'Registro exitoso');
            this.cleanForm();
            this.list()
            this.modalService.dismissAll();
            this.loading = false;
          },
          (error: HttpErrorResponse) => {
            this.loading = false;
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el registro de la Temática.',
              'error'
            )
          });
      } else {
        this.loading = false;
        Swal.fire({
          title: '¿Está seguro que desea modificar los datos de la Temática?',
          text: '',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Si',
          cancelButtonText: 'Cancelar'
        }).then((result) => {
          if (result.value) {
            this.loading = true;
            this.themeService.save(objTheme)
            .subscribe((response) => {
              this.toastr.success('La Temática se ha modificado con éxito.', 'Registro exitoso')
              this.cleanForm();
              this.list()
              this.modalService.dismissAll();
              this.loading = false;
            },
                (error: HttpErrorResponse) => {
                  Swal.fire(
                    '!Error!',
                    'No se ha podido realizar la mofificación de la Temática.',
                    'error'
                  )
                });
          } else if (result.dismiss === Swal.DismissReason.cancel) {

          }
        })
      }
    } else {
      this.loading = false;
      Swal.fire(
        '!Error!',
        'Debes completar todos los campos obligatorios.',
        'error'
      )
    }
  }

  getTheme(id) {

    this.themeService.getById(parseInt(id, 10))
      .subscribe((response) => {

        this.themeForm.controls.name.setValue(response.name);
        this.themeForm.controls.description.setValue(response.description);
        this.themeForm.controls.isActive.setValue(response.isActive);
        this.themeForm.controls.id.setValue(response.id);

      });

  }

  cleanForm(){
  
    this.themeForm.reset()
    this.themeForm.controls.id.setValue(0); 
    this.themeForm.controls.isActive.setValue(true);
    this.modalService.dismissAll();
  }
}
