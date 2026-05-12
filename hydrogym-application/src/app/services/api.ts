import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseURL = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  post(path: string, body: any): Observable<any> {
    return this.http.post(`${this.baseURL}${path}`, body, { headers: this.getHeaders() });
  }

  get(path: string): Observable<any> {
    return this.http.get(`${this.baseURL}${path}`, { headers: this.getHeaders() });
  }
}
