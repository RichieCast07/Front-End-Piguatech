import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WaterTurbidity } from '../domain/models/water-turbity';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DataWaterTurbidityReposotoryService {
  constructor(private http: HttpClient) {}

  getTurbidityTrend(): Observable<WaterTurbidity> {
    return this.http.get<WaterTurbidity>('/api/readings/turbidity').pipe(
      catchError(err => {
        console.error('Error fetching turbidity trend:', err);
        return throwError(() => new Error('Failed to fetch turbidity trend. Please try again later.'));
      })
    );
  }
}
