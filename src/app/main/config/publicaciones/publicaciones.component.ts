import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router} from '@angular/router';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { NgbModal, NgbDateStruct, NgbTypeaheadModule  } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '../../../../@core/services/document.service';
import { CommonService } from '../../../../@core/services/common.service';
import { ThemeService } from '../../../../@core/services/theme.service';
import { AuthorService } from '../../../../@core/services/author.service';
import { Observable, of, OperatorFunction  } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap, tap } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup, FormArray, FormBuilder, Validators } from '@angular/forms';
 

@Component({
  selector: 'app-publicaciones',
  templateUrl: './publicaciones.component.html',
  styleUrls: ['./publicaciones.component.scss'],
  encapsulation: ViewEncapsulation.None, 
})
export class PublicacionesComponent {

  public contentHeader: object 
  reorderable: boolean = true;
  loadingIndicator: boolean = true;
  basicSelectedOption: number = 10;
  limitPagination: number= 10;
  offsetPagination: number = 1; 
  lblComboTodos = "-- TODOS --";
  lblComboSeleccione = "-- SELECCIONE --";
  lblSeleccionarImagen = 'Seleccionar imagen';
  lblSeleccionarDocumento = 'Seleccionar documento';
  totalElements: number = 0; 
  documentsFilter: any;
  documentsList : [];
  documentsTypeList: [];
  countriesList: [];
  themesList:[];
  authorsList:[];
  public authorList: any[] = [];
  documentForm: FormGroup;
  authorsCtrl: FormArray; 
  public loading = false;
  fileCover: File;
  fileDocument: File;
  public fileCoverUrl = "";
  public fileDocumentUrl = "";
  searching = false;
	searchFailed = false;
  formatterSearchAuthors = (item: any) => item.name;
  search: OperatorFunction<string, readonly { id; name }[]> = (text$: Observable<string>) =>
		text$.pipe(
			debounceTime(300),
			distinctUntilChanged(),
			tap(() => (this.searching = false)),
			switchMap((term) =>
				this.authorService.listAuthors(term)
        .pipe(map((response) => response.data))
        .pipe(
          
					tap(() => ( this.searchFailed = false)),
					catchError(() => {
						this.searchFailed = true;
						return of([]);
					}),
				),
			),
			tap(() => (this.searching = false)),
		);

  constructor(private _router: Router 
    , private modalService: NgbModal
    , private documentService: DocumentService 
    , private commonService: CommonService 
    , private themeService: ThemeService 
    , private authorService: AuthorService
    , private toastr: ToastrService
    , private formBuilder: FormBuilder,
  ) {
    this.documentsList = [];
    this.documentsFilter = {
      documentType: "",
      name: "",
      theme: "",
      start: "",
      end: "",
      isActive: "",
      limit : this.limitPagination,
      offset  : this.offsetPagination - 1,
      sortBy : "name",
      orderBy: "asc"
    }; 
    this.documentsTypeList = [];
    this.themesList = [];
    this.countriesList = [];
    this.authorList =[];
  }

  @ViewChild('table') table!: DatatableComponent;

  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Gestión de publicaciones',
      actionButton: false,
      breadcrumb: {
        type: '',
        links: [
          {
            name: 'Configuración',
            isLink: false
          },
          {
            name: 'Publicaciones',
            isLink: true,
            link: '/configuracion/publicaciones'
          },
        ]
      }
    }
    this.getDataFilters();
    this.list(); 
    
    this.documentForm = this.crearForm();
  }

  getDataFilters(){
    this.commonService.listDocumentTypes()
      .subscribe((response  ) => {
        this.documentsTypeList = response.data;
      });

    this.commonService.listCountries()
      .subscribe((response  ) => {
        this.countriesList = response.data;
      });
    
    this.themeService.getAll(
        {
          name: "",
          isActive: "",
          limit : 99999,
          offset  : this.offsetPagination - 1
        }
      )
      .subscribe((response  ) => {
        this.themesList = response.rows;
      });

    
  }

  filterList(){
    this.totalElements = 0;
    this.loadingIndicator = true;
    this.documentsFilter.offset  = 0;
    this.list();
  }

  list() {
  
    this.documentService.getAll(this.documentsFilter)
      .subscribe((response  ) => {
        this.documentsList = response.rows;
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
    this.documentsFilter.offset = event != null ?  (event.page - 1) *  limit: this.offsetPagination * limit;
    this.documentsFilter.limit = limit;
    this.list();

  }
  onSort(event){
  
    if(event.sorts != null &&  event.sorts[0] != null){
      this.loadingIndicator = true;
      let sortInfo = event.sorts[0];
      this.documentsFilter.sortBy = sortInfo.prop;
      this.documentsFilter.orderBy = sortInfo.dir;
      this.list();

    }
  }

  crearForm() {
    this.authorsCtrl = this.formBuilder.array([], Validators.compose([Validators.required, Validators.minLength(1)]))
    const urlRegexURL = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;

    return this.formBuilder.group({
      id: [0],
      documentType: ['', Validators.required],
      themeId: ['', Validators.required],
      name: ['', Validators.required],
      resume: ['', Validators.required],
      //abstract: [''],
      code: [''],
      isActive: [true, Validators.required],
      tags: ['', Validators.required],
      authors: this.authorsCtrl,
      releaseDate: ['', Validators.required],
      editorialName: ['', Validators.required],
      editorialId: [0],
      countryId: [''],
      license: [''],
      imageCover:[this.lblSeleccionarImagen, null],
      document:[this.lblSeleccionarDocumento, null],
      urlVideo: ['',[Validators.pattern(urlRegexURL)]],
      externalLink: ['',[Validators.pattern(urlRegexURL)]],
      contactInfo: [''],
      userId: [''],
    });

  }
  validateAuthorArray(control: FormArray): { [key: string]: any } | null {
    const authors = control.value;
    if (authors.some(author => !Validators.required(author))) {
      return { invalidAuthor: true };
    }
    return null;
  }

  openModalRegister(id, modalRegister) {
    if (id != 0) {
      this.getDocument(id);
    }else{
      this.authorList = [{id: 0, name: '', isActive: true}];
      this.authorList.forEach((item) => this.formAddAuthorInput(item));
    }
    this.modalService.open(modalRegister, {
      centered: true,
      size: 'xl',
      backdrop : 'static',
      keyboard : false
    });
  }
  changeStatus(id, status){
     
    Swal.fire({
      title: `¿Está seguro que desea ${status ? 'Activar': 'Inactivar'} la Publicación?`,
      text: '',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Si',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.value) {
        this.documentService.changeStatus(id, status)
          .subscribe((response  ) => {
            this.toastr.success(`La Publicación se ha ${status ? 'activado': 'inactivado'} con éxito`, 'Cambio de estado de Publicación'); 
            this.list();
          },
          (error: HttpErrorResponse) => {
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el cambio de estado de la Publicación.',
              'error'
            )
          });
      }  
    })
  }

  getDocument(id) {

    this.documentService.getById(parseInt(id, 10))
      .subscribe((response) => {

        this.documentForm.controls.documentType.setValue(response.documentType);
        this.documentForm.controls.themeId.setValue(response.themeId);
        this.documentForm.controls.name.setValue(response.name);
        this.documentForm.controls.resume.setValue(response.resume); 
        this.documentForm.controls.isActive.setValue(response.isActive);
        this.documentForm.controls.tags.setValue(response.tags);
        //this.documentForm.controls.abstract.setValue(response.abstract);
        this.documentForm.controls.releaseDate.setValue(response.releaseDate.split("T")[0]);
        this.documentForm.controls.countryId.setValue(response.countryId == 0 ? "" : response.countryId );
        this.documentForm.controls.license.setValue(response.license);
        this.documentForm.controls.editorialName.setValue(response.editorial.name);
        this.documentForm.controls.editorialId.setValue(response.editorial.id);
        this.documentForm.controls.urlVideo.setValue(response.urlVideo); 
        this.documentForm.controls.externalLink.setValue(response.externalLink); 
        this.documentForm.controls.contactInfo.setValue(response.contactInfo); 

        if(response.documentInfo.coverName != null){
          this.documentForm.controls.imageCover.setValue(response.documentInfo.coverName); 
          this.fileCoverUrl = response.documentInfo.coverUrl;
        }
        
        if(response.documentInfo.documentName != null){
          this.documentForm.controls.document.setValue(response.documentInfo.documentName); 
          this.fileDocumentUrl = response.documentInfo.documentUrl;
        }
        
        this.documentForm.controls.id.setValue(response.id);
        this.authorList = response.authors;
      
        this.authorList.forEach((item) => this.formAddAuthorInput(item));

      });

  }

  saveDocument() {
    this.documentForm.markAllAsTouched();
    if (this.documentForm.valid) {
      this.loading = true;
      let objDocument = this.documentForm.value; 

      const formData = new FormData(); 
 
      formData.append('id', objDocument.id);
      formData.append('documentType', objDocument.documentType);
      formData.append('themeId', objDocument.themeId);
      formData.append('name', objDocument.name);
      formData.append('resume', objDocument.resume);
      //if(objDocument.abstract != null)
        //formData.append('abstract', objDocument.abstract);
      formData.append('code', 'PENDIENTE');
      formData.append('isActive', objDocument.isActive);
      formData.append('tags', objDocument.tags); 
      formData.append('editorial.id', objDocument.editorialId == null ? 0 :  objDocument.editorialId );
      formData.append('editorial.name', objDocument.editorialName);
      formData.append('countryId', objDocument.countryId);
      formData.append('urlVideo', objDocument.urlVideo == null ? "" : objDocument.urlVideo );
      if(objDocument.license != null)
        formData.append('license', objDocument.license);
      formData.append('releaseDate', objDocument.releaseDate);
      if(objDocument.externalLink != null)
        formData.append('externalLink', objDocument.externalLink);
      if(objDocument.contactInfo != null)
        formData.append('contactInfo', objDocument.contactInfo);

      objDocument.authors.forEach((obj, index) => {
        if(obj.id){
          formData.append(`authors[${index}].id`, obj.id);
          formData.append(`authors[${index}].name`, obj.name);
          formData.append(`authors[${index}].isActive`, "true");
        }else{
          formData.append(`authors[${index}].id`, "0");
          formData.append(`authors[${index}].name`, obj);
          formData.append(`authors[${index}].isActive`, "true");
        }
        
      });

      if(this.fileCover != null || objDocument.imageCover != this.lblSeleccionarImagen){
        formData.append('cover', this.fileCover == null ? new Blob :  this.fileCover , objDocument.imageCover);
      } 

      if(this.fileDocument != null || objDocument.document != this.lblSeleccionarDocumento)
        formData.append('document', this.fileDocument == null ? new Blob :  this.fileDocument , objDocument.document);

      if (objDocument.id == 0) {
        this.documentService.save(formData)
          .subscribe((response) => {
            this.toastr.success('La Publicación se ha registrado con éxito.', 'Registro exitoso');
            this.cleanForm();
            this.list()
            this.modalService.dismissAll();
            this.loading = false;
          },
          (error: HttpErrorResponse) => {
            this.loading = false;
            Swal.fire(
              '!Error!',
              'No se ha podido realizar el registro de la Publicación.',
              'error'
            )
          });
      } else {
        this.loading = false;
        Swal.fire({
          title: '¿Está seguro que desea modificar los datos de la Publicación?',
          text: '',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Si',
          cancelButtonText: 'Cancelar'
        }).then((result) => {
          if (result.value) {
            this.loading = true;
            this.documentService.save(formData)
            .subscribe((response) => {
              this.toastr.success('La Publicación se ha modificado con éxito.', 'Registro exitoso')
              this.cleanForm();
              this.list()
              this.modalService.dismissAll();
              this.loading = false;
            },
                (error: HttpErrorResponse) => {
                  Swal.fire(
                    '!Error!',
                    'No se ha podido realizar la mofificación de la Publicación.',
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

  cleanForm(){
  
    this.documentForm.reset()
    this.documentForm.controls.id.setValue(0); 
    this.documentForm.controls.isActive.setValue(true);
    this.documentForm.controls.documentType.setValue(''); 
    this.documentForm.controls.themeId.setValue(''); 
    this.documentForm.controls.countryId.setValue(''); 
    this.documentForm.controls.imageCover.setValue(this.lblSeleccionarImagen); 
    this.documentForm.controls.document.setValue(this.lblSeleccionarDocumento); 
    this.documentForm.controls.contactInfo.setValue(''); 
    this.documentForm.controls.externalLink.setValue(''); 

    this.formAuthorsArray.value.forEach((item) => this.formAuthorsArray.value.findLast((elem, index) => this.formRemoveAuthorInput(index)));

    this.fileCover = null;
    this.fileDocument = null;
    this.fileCoverUrl = '';
    this.fileDocumentUrl = '';
    
    this.modalService.dismissAll();
  }
 

  public get formAuthorsArray() {
    var obj = this.documentForm.get('authors') as FormArray 
    return obj;
  }

  formAddAuthorInput(value){
    this.formAuthorsArray.push(this.formBuilder.control(value, [Validators.required]));
  }

  formRemoveAuthorInput(i: number) { 
    this.formAuthorsArray.removeAt(i);
  }

  onFileCoverSelected(event: any): void {
    const files: FileList = event.target.files;
    this.fileCover = files[0];
    this.documentForm.controls.imageCover.setValue(this.fileCover.name); 
  }

  onFileDocumentSelected(event: any): void {
    const files: FileList = event.target.files;
    this.fileDocument = files[0];
    this.documentForm.controls.document.setValue(this.fileDocument.name); 
  }

  formRemoveCover() {
    this.fileCoverUrl = '';
    this.documentForm.controls.imageCover.setValue(this.lblSeleccionarImagen); 
  }

  formRemoveDocument() {
    this.fileDocumentUrl = '';
    this.documentForm.controls.document.setValue(this.lblSeleccionarDocumento); 
  }

  export(){

    let type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    this.documentService.export(this.documentsFilter)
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
