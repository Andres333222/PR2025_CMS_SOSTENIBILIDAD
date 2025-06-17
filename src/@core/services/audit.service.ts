import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, empty } from 'rxjs';
import { environment } from '../../environments/environment'; 

@Injectable({
    providedIn: 'root'
})
export class AuditService {
    private baseURL = environment.apiUrl;

    constructor(private http: HttpClient ) {

    }

    getAll(filterDto: any): Observable<any> {

        if (filterDto != null) { 
            return this.http.get(`${this.baseURL}/api/audit`,
                {
                    params: new HttpParams()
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

    export(params): Observable<any> { 
        return this.http.get(`${this.baseURL}/api/audit/export`,
        {
            params: new HttpParams()
                .set('start', params.start)
                .set('end', params.end),
            observe:'response',
            responseType: 'blob' 
        });
        
    }
}