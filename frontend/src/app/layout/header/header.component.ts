import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { trigger, transition, style, animate } from '@angular/animations';
import { ThemeService } from '../../core/theme/theme.service';

export interface NavItem {
  label: string;
  route?: string;
  href?: string;
  children?: { label: string; route?: string; href?: string }[];
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  animations: [
    trigger('dropdownAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px) scale(0.95)' }),
        animate('300ms cubic-bezier(0.23, 1, 0.32, 1)', 
        style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ])
  ]
})
export class HeaderComponent {
   public readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);

  readonly user = this.auth.currentUser;
  readonly isLoggedIn = this.auth.isLoggedIn;
  openDropdown = signal<string | null>(null);
  userMenuOpen = signal(false);

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/' },
    {
      label: 'Digital Gold',
      children: [
        { label: 'Buy Digital Gold', route: '/digital-gold' },
        { label: 'Digital Silver', route: '/digital-silver' }
      ]
    },
    { label: 'Sell Old Gold', href: '#' },
    { label: 'Gold Loans', route: '/gold-loans' },
    {
      label: 'Shop',
      children: [
        { label: 'Shop Jewellery', href: '#' },
        { label: 'Authorized Dealers', href: '#' }
      ]
    },
    {
      label: 'For Business',
      children: [
        { label: 'Partner with Us', href: '#' },
        { label: 'Refineries', href: '#' }
      ]
    },
    { label: 'Partner with Us', href: '#' },
    { label: 'Investors', href: '#' }
  ];

  toggleDropdown(id: string): void {
    this.openDropdown.update((v) => (v === id ? null : id));
  }

  closeDropdowns(): void {
    this.openDropdown.set(null);
    this.userMenuOpen.set(false);
  }

// OR, if you prefer keeping them as methods for now:
getUserLabel(): string {
  const u = this.user(); // Removed the extra ()
  return u?.fullName ?? 'guest user';
}

getInitial(): string {
  const u = this.user(); // Removed the extra ()
  return u?.fullName?.charAt(0)?.toUpperCase() ?? 'G';
}
}
