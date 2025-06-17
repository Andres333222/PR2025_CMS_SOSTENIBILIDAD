import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { takeUntil, first } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { CoreConfigService } from '@core/services/config.service';
import Swal from 'sweetalert2/dist/sweetalert2.js'; 
import { ToastrService } from 'ngx-toastr';
import { LoginService } from '@core/services/login.service';
import { ReCaptchaV3Service } from 'libs/ng-recaptcha'; 
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-auth-login-v2',
  templateUrl: './auth-login-v2.component.html',
  styleUrls: ['./auth-login-v2.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AuthLoginV2Component implements OnInit {
  //  Public
  public coreConfig: any;
  public loginForm: UntypedFormGroup;
  public loading = false;
  public submitted = false;
  public returnUrl: string;
  public error = '';
  public passwordTextType: boolean;

  // Private
  private _unsubscribeAll: Subject<any>;

  /**
   * Constructor
   *
   * @param {CoreConfigService} _coreConfigService
   */
  constructor(
    private _coreConfigService: CoreConfigService,
    private _formBuilder: UntypedFormBuilder,
    private _route: ActivatedRoute,
    private _router: Router,
    private toastr: ToastrService,
    //private _authenticationService: AuthenticationService,
    private loginService: LoginService,
    private recaptchaV3Service: ReCaptchaV3Service
  ) {
    // redirect to home if already logged in
    /*if (this._authenticationService.currentUserValue) {
      this._router.navigate(['/']);
    }
    */
    this._unsubscribeAll = new Subject();

    // Configure the layout
    this._coreConfigService.config = {
      layout: {
        navbar: {
          hidden: true
        },
        menu: {
          hidden: true
        },
        footer: {
          hidden: true
        },
        customizer: false,
        enableLocalStorage: false
      }
    };
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.loginForm.controls;
  }

  /**
   * Toggle password
   */
  togglePasswordTextType() {
    this.passwordTextType = !this.passwordTextType;
  }
  validarCaptcha() {

    this.loginForm.markAllAsTouched();
    if (this.loginForm.valid) {
      this.loading = true;

      this.recaptchaV3Service.execute('importantAction').subscribe((token: string) => {
        this.loginService.authCaptcha(token).subscribe((response) => {
          var flagCaptcha = response;

          if (flagCaptcha) {
            this.onAuth();
          } else {
            this.loading = false;
            this.toastr.error('No puede loguerse ya que no ha superado la validación Captcha.');
          }
        });

      });
    }

  }

  onAuth() {
    
    this.loginForm.markAllAsTouched();
    if (this.loginForm.valid) {
      this.loading = true;
      let formValues = this.loginForm.value;

      let obj ={
        username: formValues.email,
        password: formValues.password,
        terminal: this.getOSfunction(),
        browser: this.getBrowserName(),
        systemCode: 0
      }
      this.loginService.authLogin(obj).subscribe((response => {
        if (response) {
          var authData = response.authToken;
          var userData = response.user;

          localStorage.setItem('currentUser', JSON.stringify(userData));
          localStorage.setItem('authData', JSON.stringify(authData));
 
          if(userData.role == 'Administrador' || userData.role == 'GestorFuncional' ){
            this._router.navigateByUrl('/configuracion/usuarios');
          }else{
            this._router.navigateByUrl('/configuracion/publicaciones');
          }
          

        } else {
          this.toastr.error('¡Credenciales incorrectas!');
        }
        this.loading = false;
      }),
      (error: HttpErrorResponse) => {
       
        this.loading = false;
        if(error.status == 400){
          Swal.fire(
            '!Error!',
            error.error,
            'error'
          )
        }else if(error.status == 0 || error.status == 405){
          Swal.fire(
            '!Error!',
            "Error de conexión",
            'error'
          )
         
        }else{
          
          Swal.fire(
            '!Error!',
            'Credenciales incorrectas',
            'error'
          )
        }
        
      });
      
    
    }
  }
  onSubmit() {
    this.submitted = true;
 
  }

  // Lifecycle Hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit(): void {
    this.loginForm = this._formBuilder.group({
      email: ['', [ Validators.required
                  , Validators.email
                  , Validators.pattern('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
              ]],
      password: ['', Validators.required]
    });

    localStorage.removeItem('currentUser');
    localStorage.removeItem('authData');

    // Subscribe to config changes
    this._coreConfigService.config.pipe(takeUntil(this._unsubscribeAll)).subscribe(config => {
      this.coreConfig = config;
    });
  }

  getBrowserName(){
    
    let browserInfo = navigator.userAgent;
    let browser;
    if (browserInfo.includes('Opera') || browserInfo.includes('Opr')) {
      browser = 'Opera';
    } else if (browserInfo.includes('Edg')) {
      browser = 'Edge';
    } else if (browserInfo.includes('Chrome')) {
      browser = 'Chrome';
    } else if (browserInfo.includes('Safari')) {
      browser = 'Safari';
    } else if (browserInfo.includes('Firefox')) {
      browser = 'Firefox'
    } else {
      browser = 'unknown'
    }
    return browser;
}

getOSfunction (){
  let os = navigator.userAgent;
  let finalOs="";
  if (os.search('Windows')!==-1){
      finalOs="Windows";
  }
  else if (os.search('Mac')!==-1){
      finalOs="MacOS";
  }
  else if (os.search('X11')!==-1 && !(os.search('Linux')!==-1)){
      finalOs="UNIX";
  }
  else if (os.search('Linux')!==-1 && os.search('X11')!==-1){
      finalOs="Linux"
  }
  
  return finalOs;
  }
  ngOnDestroy(): void {
    
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }
}
