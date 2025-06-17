import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, empty } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class LoginService {
    constructor(private http: HttpClient) { }
    private baseURL = environment.apiUrl;

    authLogin(login): Observable<any> {
        return this.http.post(`${this.baseURL}/api/auth/admin`, login);
    }

    refreshAuthToken(): Observable<any> {
        let authData   = JSON.parse(localStorage.getItem('authData'));
        let obj={
            accessToken: authData.accessToken,
            refreshToken: authData.refreshToken
        }
  
        return this.http.post(`${this.baseURL}/api/auth/refresh-token`, obj);
    }

    authCaptcha(token:string): Observable<any> {
    
        return this.http.get(`${this.baseURL}/api/auth/captcha`, 
            {  
                params: new HttpParams().set('token', token)
            }
        );
    }
    
}