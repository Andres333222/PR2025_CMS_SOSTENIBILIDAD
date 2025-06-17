import { Injectable } from '@angular/core';
import { HttpClient  } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment'; 

@Injectable({
    providedIn: 'root'
})
export class CommonService {
    private baseURL = environment.apiUrl;
    
    constructor(private http: HttpClient ) {

    }

    listCountries(): Observable<any> {
        return this.http.get(`${this.baseURL}/api/common/country`);
    }

    listDocumentTypes(): Observable<any> {
        return this.http.get(`${this.baseURL}/api/common/documenttype`);
    }

    listRequestStatus(): Observable<any> {
        return this.http.get(`${this.baseURL}/api/common/requeststatus`);
    }

    listRoles(): Observable<any> {
        return this.http.get(`${this.baseURL}/api/common/role`);
    }
}