import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface DashboardStats {
  totalUsers: number;
  totalActivities: number;
  services: { name: string; count: number; percentage: string }[];
  scanResults: { name: string; count: number }[];
  dailyTrends: any[];
  recentActivities: any[];
  userGrowth: any[];
}

const API_BASE_URL = 'http://localhost:4000';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  private statsSignal = signal<DashboardStats | null>(null);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string>('');

  readonly dashboardStats = this.statsSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  fetchDashboardStats(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set('');

    this.http
      .get<{ success: boolean; data: DashboardStats }>(
        `${API_BASE_URL}/api/admin/dashboard-stats`
      )
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.statsSignal.set(response.data);
          }
          this.loadingSignal.set(false);
        },
        error: (err) => {
          console.error('Failed to fetch dashboard stats:', err);
          this.errorSignal.set(
            err?.error?.message || 'Failed to load dashboard data'
          );
          this.loadingSignal.set(false);
        }
      });
  }

  getScanResultCount(name: string): number {
    const stats = this.statsSignal();
    if (!stats?.scanResults) return 0;
    return (
      stats.scanResults.find(s => s.name === name)?.count || 0
    );
  }
}
