import { Injectable } from '@angular/core';
import { HttpClient  } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment'; 

@Injectable({
    providedIn: 'root'
})
export class AuthorService {
    private baseURL = environment.apiUrl;
    
    constructor(private http: HttpClient ) {

    }

    listAuthors(name:string): Observable<any> {
        return this.http.get(`${this.baseURL}/api/author?name=${name}`);
    }
 
}