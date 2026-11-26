import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiserviceService {

  constructor(private _http:HttpClient) { }

  //connection back front

  apiUrl='http://localhost:3000/equipe';

  //Data

  getAllData():Observable<any>{
    return this._http.get(this.apiUrl);
  }
}