import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, empty } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateUsuarioDto } from '../models/user.create.model'; 
 

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private baseURL = environment.apiUrl;
 
    constructor(private http: HttpClient ) {

    }
    
    getAll(filterUsuarioDto: any): Observable<any> {
 
        if (filterUsuarioDto != null) { 
            return this.http.get(`${this.baseURL}/api/user`,
                {
                    params: new HttpParams()
                        .set('email', filterUsuarioDto.email)
                        .set('name', filterUsuarioDto.name)
                        .set('role', filterUsuarioDto.role)
                        .set('requestStatus', filterUsuarioDto.requestStatus)
                        .set('isActive', filterUsuarioDto.isActive)
                        .set('limit', filterUsuarioDto.limit)
                        .set('offset', filterUsuarioDto.offset)
                        .set('sortBy', filterUsuarioDto.sortBy)
                        .set('orderBy', filterUsuarioDto.orderBy) 
                });
        } else {
            return empty();
        }
    }
    save(user: CreateUsuarioDto): Observable<CreateUsuarioDto> {
         
        return this.http.post<CreateUsuarioDto>(`${this.baseURL}/api/user`, user );
    }
    getById(id: number): Observable<any> {
        if (id != null) {
             
            return this.http.get(`${this.baseURL}/api/user/${id}` );
        } else {
            return empty();
        }
    }
    getByEmail(correo: string): Observable<any> {
        if (correo != null) {
             
            return this.http.get(`${this.baseURL}/api/user/email`, {
                params: new HttpParams().set('email', correo) 
            }
            );
        } else {
            return empty();
        }
    }

    changeStatus(id: number, status: boolean): Observable<any> {
        let obj = {
            id: id,
            isActive: status
        };
        return this.http.put(`${this.baseURL}/api/user/change-status`, obj );
    }

    changeRequestStatus(id: number, requestStatus): Observable<any> {
        let obj = {
            id: id,
            requestStatus: requestStatus
        };
        return this.http.put(`${this.baseURL}/api/user/change-request`, obj );
    }
}