import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute} from '@angular/router';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { HttpErrorResponse } from '@angular/common/http';
import { CreateUsuarioDto } from '../../../../@core/models/user.create.model';
import { ListUsuarioDto } from '../../../../@core/models/user.list.model'; 
import { UserService } from '../../../../@core/services/user.service';
import { CommonService } from '../../../../@core/services/common.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
})
export class UsuariosComponent implements OnInit  {

  public contentHeader: object
  reorderable: boolean = true;
  loadingIndicator: boolean = true;
  basicSelectedOption: number = 10;
  limitPagination: number= 10;
  offsetPagination: number = 1; 
  lblComboTodos = "-- TODOS --";
  lblComboSeleccione = "-- SELECCIONE --";
  totalElements: number = 0; 
  usuarioCreate: CreateUsuarioDto;
  usuariosFilter: any;
  userStatusList: [];
  statusList : [];
  perfilesList: [];
  usuarioList : [];
  public usuarioForm: any;
  public loading = false;

  constructor(private _router: Router , private _route: ActivatedRoute
    , private modalService: NgbModal
    , private userService: UserService
    , private commonService: CommonService
    , private toastr: ToastrService
    , private formBuilder: FormBuilder,
  ) {
    this.usuarioCreate = new CreateUsuarioDto();
    this.userStatusList = [];
    this.statusList = [];
    this.usuarioList = [];
    this.perfilesList = [];
    this.usuariosFilter = {
      email: "",
      name: "",
      role: "",
      requestStatus: "",
      isActive: "",
      limit : this.limitPagination,
      offset  : this.offsetPagination -1,
      sortBy : "name",
      orderBy: "asc"
    }; 
  }

  @ViewChild('table') table!: DatatableComponent;

  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Gestión de Usuarios',
      actionButton: false,
      breadcrumb: {
        type: '',
        links: [
          {
            name: 'Configuración',
            isLink: false
          },
          {
            name: 'Usuarios',
            isLink: true,
            link: '/configuracion/usuarios'
          },
        ]
      }
    }
    this.list(); 
    this.getDataFilters();

    this.usuarioForm = this.crearForm();
  
  }

  
  getDataFilters(){
    this.commonService.listRequestStatus()
      .subscribe((response  ) => {
        this.userStatusList = response.data;
      });

    this.commonService.listRoles()
      .subscribe((response  ) => {
        this.perfilesList = response.data;
      });
    
  }

  filterList(){
    this.totalElements = 0;
    this.loadingIndicator = true;
    this.usuariosFilter.offset  = 0;
    this.list();
  }

  list() {
  
    this.userService.getAll(this.usuariosFilter)
      .subscribe((response  ) => {
        this.usuarioList = response.rows;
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
    this.usuariosFilter.offset = event != null ?  (event.page - 1) *  limit: this.offsetPagination * limit;
    this.usuariosFilter.limit = limit;
    this.list();

  }
  onSort(event){
  
    if(event.sorts != null &&  event.sorts[0] != null){
      this.loadingIndicator = true;
      let sortInfo = event.sorts[0];
      this.usuariosFilter.sortBy = sortInfo.prop;
      this.usuariosFilter.orderBy = sortInfo.dir;
      this.list();

    }

  }

  changeStatusUser(id, status){
    Swal.fire({
      title: `¿Está seguro que desea ${status ? 'Activar': 'Inactivar'} el Usuario?`,
      text: '',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Si',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.value) {
        this.userService.changeStatus(id, status)
          .subscribe((response  ) => {
            this.toastr.success(`El Usuario se ha ${status ? 'activado': 'inactivado'} con éxito`, 'Cambio de estado de Usuario'); 
            this.list();
          },
          (error: HttpErrorResponse) => {
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el cambio de estado del Usuario.',
              'error'
            )
          });
      }  
    })
  }
  changeStatusRequest(id){
    Swal.fire({
      title: `¿Desea Aprobar o rechazar la solicitud`,
      //text: `¿Está seguro que desea ${status == 1 ? 'aprobar': 'denegar'} el registro del usuario?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Aprobar',
      cancelButtonText: 'Rechazar'
    }).then((result) => {
      if (result.value || result.dismiss=='cancel') {
        var status = result.isConfirmed ? 2: 3; //TODO:
       
        this.userService.changeRequestStatus(id, status)
          .subscribe((response  ) => {
            this.toastr.success(`El Usuario se ha ${status == 2? 'aprobado': 'rechazado'} con éxito`, 'Cambio de estado de solicitud del Usuario'); 
            this.list();
          },
          (error: HttpErrorResponse) => {
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el cambio de estado de solicitud del Usuario.',
              'error'
            )
          });
      }
    })
  }

  crearForm() {

    return this.formBuilder.group({
      name: ['', Validators.required],
      lastname: ['', Validators.required],
      email: ['', [Validators.required, Validators.pattern('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')]],
      role: ['', Validators.required],
      id: [0],
      isActive: [true, Validators.required],
      requestStatus: [1],
    });

  }
  openModalRegister(id, modalRegister) {
 
    if (id != 0) {
      this.getUser(id);
    }

    this.modalService.open(modalRegister, {
      centered: true,
      size: 'lg',
      backdrop : 'static',
      keyboard : false
    });
  }
  saveUser() {
    this.usuarioForm.markAllAsTouched();
    if (this.usuarioForm.valid) {
      this.loading = true;
      let objUsuario = this.usuarioForm.value;
      objUsuario.role = parseInt(objUsuario.role, 10);
      if (objUsuario.id == 0) {
        objUsuario.requestStatus = 1;
        this.userService.save(objUsuario)
          .subscribe((response) => {
            this.toastr.success('El usuario se ha registrado con éxito.', 'Registro exitoso');
            this.cleanForm();
            this.list()
            this.modalService.dismissAll();
            this.loading = false;
          },
          (error: HttpErrorResponse) => {
            this.loading = false;
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el registro de Usuario.',
              'error'
            )
          });
      } else {
        this.loading = false;
        Swal.fire({
          title: '¿Está seguro que desea modificar los datos del Usuario?',
          text: '',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Si',
          cancelButtonText: 'Cancelar'
        }).then((result) => {
          if (result.value) {
            this.loading = true;
            this.userService.save(objUsuario)
            .subscribe((response) => {
              this.toastr.success('El usuario se ha modificado con éxito.', 'Registro exitoso')
              this.cleanForm();
              this.list()
              this.modalService.dismissAll();
              this.loading = false;
            },
                (error: HttpErrorResponse) => {
                  Swal.fire(
                    '!Error!',
                    'No se ha podido realizar la mofificación del Usuario.',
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

  getUser(id) {

    this.userService.getById(parseInt(id, 10))
      .subscribe((response) => {

        this.usuarioForm.controls.name.setValue(response.name);
        this.usuarioForm.controls.lastname.setValue(response.lastName);
        this.usuarioForm.controls.email.setValue(response.email);
        this.usuarioForm.controls.role.setValue(response.role); 
        this.usuarioForm.controls.isActive.setValue(response.isActive);
        this.usuarioForm.controls.requestStatus.setValue(response.requestStatus);
        this.usuarioForm.controls.id.setValue(response.id);

      });

  }

  cleanForm(){
  
    this.usuarioForm.reset()
    this.usuarioForm.controls.id.setValue(0);
    this.usuarioForm.controls.role.setValue("");
    this.usuarioForm.controls.requestStatus.setValue(1);
    this.usuarioForm.controls.isActive.setValue(true);
    this.modalService.dismissAll();
  }

}
