import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/admin/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);

  readonly dashboardStats = this.adminService.dashboardStats;
  readonly isLoading = this.adminService.isLoading;
  readonly error = this.adminService.error;

  ngOnInit() {
    this.adminService.fetchDashboardStats();
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  }

  getStatusBadgeClass(result: string): string {
    if (!result) return 'status-default';
    if (result === 'Success') return 'status-success';
    if (result === 'Fraud Flagged') return 'status-fraud';
    return 'status-warning';
  }

  getServiceBadgeClass(service: string): string {
    const classes: { [key: string]: string } = {
      'Digital Gold': 'service-gold',
      'Digital Silver': 'service-silver',
      'Gold Loans': 'service-loans',
      'Sell Old Gold': 'service-sell',
      'AI Scans': 'service-scan'
    };
    return classes[service] || 'service-default';
  }

  getScanResultCount(resultName: string): number {
    return this.adminService.getScanResultCount(resultName);
  }
}
