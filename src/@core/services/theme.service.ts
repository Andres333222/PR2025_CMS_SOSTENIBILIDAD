import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, empty } from 'rxjs';
import { environment } from '../../environments/environment'; 

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private baseURL = environment.apiUrl;

    currentUser  = JSON.parse(localStorage.getItem('currentUser'));

    constructor(private http: HttpClient ) {

    }

    getAll(filterDto: any): Observable<any> {
 
        if (filterDto != null) { 
            return this.http.get(`${this.baseURL}/api/theme`,
                {
                    params: new HttpParams()
                        .set('name', filterDto.name)
                        .set('isActive', filterDto.isActive)
                        .set('limit', filterDto.limit)
                        .set('offset', filterDto.offset)
                        .set('sortBy', filterDto.sortBy)
                        .set('orderBy', filterDto.orderBy) 
                });
        } else {
            return empty();
        }
    }

    save(entity): Observable<any> {
        return this.http.post(`${this.baseURL}/api/theme`, entity );
    }

    getById(id: number): Observable<any> {
        if (id != null) {
            return this.http.get(`${this.baseURL}/api/theme/${id}` );
        } else {
            return empty();
        }
    } 
    
    changeStatus(id: number, isActive: boolean): Observable<any> {
        let obj = {
            id: id,
            isActive: isActive
        };
        return this.http.put(`${this.baseURL}/api/theme`, obj );
    }

}