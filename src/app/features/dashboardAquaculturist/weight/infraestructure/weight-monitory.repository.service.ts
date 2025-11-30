// src/app/services/weight-monitory-repository.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

interface WeightTrendData {
  month: number;
  avg_weight: number;
}

@Injectable({
  providedIn: 'root'
})
export class WeightMonitoryRepositoryService {
  private baseUrl = 'http://127.0.0.1:8000/readings';

  constructor(private http: HttpClient) {}

  getWeightTrend(): Observable<any> {
    return this.http.get(`${this.baseUrl}/weight-trend`).pipe(
      catchError(err => {
        console.error('Error fetching weight trend:', err);
        return throwError(() => new Error('Failed to fetch weight trend. Please try again later.'));
      })
    );
  }
}
