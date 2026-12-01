import { Injectable, inject, signal } from '@angular/core';
import { API_URL } from './api-config';
import { HttpClient } from '@angular/common/http';
import { map, Observable, timeout, tap, shareReplay } from 'rxjs';
import { SeasonHistory } from '../models/history.model';
import {
  ApiResponse,
  ConstructorStanding,
  DashboardData,
  DriverStanding,
  Race,
  StatisticsData,
} from '../models/f1.model';

@Injectable({
  providedIn: 'root',
})
export class F1Service {
  private http = inject(HttpClient);
  private apiUrl = inject(API_URL);
  updatedAt = signal<string | null>(null);
  readonly seasonHistory = signal<SeasonHistory | null>(null);
  private historyRequest: Observable<SeasonHistory> | null = null;

  getHistory(): Observable<SeasonHistory> {
    if (!this.historyRequest) {
      this.historyRequest = this.http
        .get<ApiResponse<SeasonHistory>>(`${this.apiUrl}/history`)
        .pipe(
          timeout(45000),
          map((response) => response.data),
          tap((history) => this.seasonHistory.set(history)),
          shareReplay({ bufferSize: 1, refCount: true }),
        );
    }

    return this.historyRequest;
  }

  getDashboard(season = 'current'): Observable<DashboardData> {
    return this.http
      .get<ApiResponse<DashboardData>>(`${this.apiUrl}/dashboard`, { params: { season } })
      .pipe(
        timeout(15000),
        tap((res) => this.updatedAt.set(res.meta.updatedAt)),
        map((res) => res.data),
      );
  }

  getDrivers(season = 'current'): Observable<DriverStanding[]> {
    return this.http
      .get<ApiResponse<DriverStanding[]>>(`${this.apiUrl}/drivers`, { params: { season } })
      .pipe(
        timeout(15000),
        tap((res) => this.updatedAt.set(res.meta.updatedAt)),
        map((res) => res.data),
      );
  }

  getConstructors(season = 'current'): Observable<ConstructorStanding[]> {
    return this.http
      .get<ApiResponse<ConstructorStanding[]>>(`${this.apiUrl}/constructors`, {
        params: { season },
      })
      .pipe(
        timeout(15000),
        tap((res) => this.updatedAt.set(res.meta.updatedAt)),
        map((res) => res.data),
      );
  }

  getRaces(season = 'current'): Observable<Race[]> {
    return this.http.get<ApiResponse<Race[]>>(`${this.apiUrl}/races`, { params: { season } }).pipe(
      timeout(15000),
      tap((res) => this.updatedAt.set(res.meta.updatedAt)),
      map((res) => res.data),
    );
  }

  getStatistics(season = 'current'): Observable<StatisticsData> {
    return this.http
      .get<ApiResponse<StatisticsData>>(`${this.apiUrl}/statistics`, { params: { season } })
      .pipe(
        timeout(15000),
        tap((res) => this.updatedAt.set(res.meta.updatedAt)),
        map((res) => res.data),
      );
  }
}
