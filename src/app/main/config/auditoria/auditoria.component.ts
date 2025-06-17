import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { NgbModal, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { AuditService } from '../../../../@core/services/audit.service';

@Component({
  selector: 'app-auditoria',
  templateUrl: './auditoria.component.html',
  styleUrls: ['./auditoria.component.scss']
})
export class AuditoriaComponent {
  public contentHeader: object
  public basicDPdata1: NgbDateStruct;
  public basicDPdata2: NgbDateStruct;
  public selectMultiSelected = [{ name: 'Karyn Wright' }];
  reorderable: boolean = true;
  loadingIndicator: boolean = true;
  basicSelectedOption: number = 10;
  limitPagination: number= 10;
  offsetPagination: number = 1; 
  lblComboTodos = "-- TODOS --";
  totalElements: number = 0;
  auditFilter: any;
  auditList : []; 
  public loading = false;
 
  constructor(private _router: Router 
    , private modalService: NgbModal
    , private auditService: AuditService
  ) {
    this.auditList = [];
    this.auditFilter = {
      start: "",
      end: "", 
      limit : this.limitPagination,
      offset  : this.offsetPagination -1,
      sortBy : "name",
      orderBy: "asc"
    }; 
  }

  @ViewChild('table') table!: DatatableComponent;

  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Auditoría',
      actionButton: false,
      breadcrumb: {
        type: '',
        links: [
          {
            name: 'Configuración',
            isLink: false
          },
          {
            name: 'Auditoría',
            isLink: true,
            link: '/configuracion/auditoria'
          },
        ]
      }
    }

    this.list(); 
    this.getDataFilters();

  }

  
  getDataFilters(){
    
  }

  filterList(){
    this.totalElements = 0;
    this.loadingIndicator = true;
    this.auditFilter.offset  = 0;
    this.list();
  }

  list() {
  
    this.auditService.getAll(this.auditFilter)
      .subscribe((response  ) => {
        this.auditList = response.rows;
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
    this.auditFilter.offset = event != null ?  (event.page - 1) *  limit: this.offsetPagination * limit;
    this.auditFilter.limit = limit;
    this.list();

  }
  onSort(event){
  
    if(event.sorts != null &&  event.sorts[0] != null){
      this.loadingIndicator = true;
      let sortInfo = event.sorts[0];
      this.auditFilter.sortBy = sortInfo.prop;
      this.auditFilter.orderBy = sortInfo.dir;
      this.list();

    }

  }

  export(){

    let type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    this.auditService.export(this.auditFilter)
      .subscribe((response  ) => {
        let fileName = response.headers.get('content-disposition')?.split(';')[1].split('=')[1];
        this.downLoadFile(response.body, type , fileName);
        
      });;
      
  }

  downLoadFile(data: any, type: string, fileName) {
    let blob:Blob = data as Blob;

    let  a = document.createElement('a');
    a.download=fileName;
    a.href = window.URL.createObjectURL(blob);
    a.click()
  
  }
}
