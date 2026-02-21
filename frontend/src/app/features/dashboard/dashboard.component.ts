import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  readonly user = this.auth.currentUser;

  ngOnInit(): void {
    // If user is admin, redirect to admin dashboard
    const currentUser = this.user();
    if (currentUser?.role === 'admin') {
      this.router.navigate(['/admin']);
    }
  }
}
