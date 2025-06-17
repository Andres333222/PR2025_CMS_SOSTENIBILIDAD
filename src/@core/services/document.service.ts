import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, empty } from 'rxjs';
import { environment } from '../../environments/environment'; 

@Injectable({
    providedIn: 'root'
})
export class DocumentService {
    private baseURL = environment.apiUrl;

    currentUser  = JSON.parse(localStorage.getItem('currentUser'));

    constructor(private http: HttpClient ) {

    }

    getAll(filterDto: any): Observable<any> {
 
        if (filterDto != null) { 
            return this.http.get(`${this.baseURL}/api/document`,
                {
                    params: new HttpParams()
                        .set('name', filterDto.name)
                        .set('isActive', filterDto.isActive)
                        .set('documentType', filterDto.documentType)
                        .set('theme', filterDto.theme)
                        .set('start', filterDto.start)
                        .set('end', filterDto.end)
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
        return this.http.post(`${this.baseURL}/api/document`, entity );
    }

    getById(id: number): Observable<any> {
        if (id != null) {
            return this.http.get(`${this.baseURL}/api/document/${id}` );
        } else {
            return empty();
        }
    } 
    
    changeStatus(id: number, isActive: boolean): Observable<any> {
        let obj = {
            id: id,
            isActive: isActive
        };
        return this.http.put(`${this.baseURL}/api/document`, obj );
    }

    export(params): Observable<any> { 
        return this.http.get(`${this.baseURL}/api/document/export`,
        {
            params: new HttpParams(),
            observe:'response',
            responseType: 'blob' 
        });
        
    }
}