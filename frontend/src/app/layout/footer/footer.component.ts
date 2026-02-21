import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
  readonly products = [
    { label: 'Digital Gold', route: '/digital-gold' },
    { label: 'Digital Silver', route: '/digital-silver' },
    { label: 'Gold Loans', route: '/gold-loans' },
    { label: 'Sell Old Gold', href: '#' },
    { label: 'Shop Jewellery', href: '#' },
    { label: 'Authorized Dealers', href: '#' }
  ];

  readonly services = [
    { label: 'Refineries', href: '#' },
    { label: 'SPOT', href: '#' },
    { label: 'Calculators', href: '#' },
    { label: 'Partner with Us', href: '#' },
    { label: 'Change Mobile Number', href: '#' }
  ];

  readonly company = [
    { label: 'Trustee Certificate', href: '#' },
    { label: 'About Us', href: '#' },
    { label: 'Subsidiaries', href: '#' },
    { label: 'Investors', href: '#' },
    { label: 'News & Insights', href: '#' },
    { label: 'FAQs', href: '#' },
    { label: 'Help & Support', href: '#' },
    { label: 'Terms & Conditions', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Disclaimer', href: '#' },
    { label: 'Policies', href: '#' },
    { label: 'Sitemap', href: '#' }
  ];

  readonly social = [
    { label: 'YouTube', href: '#', icon: 'youtube' },
    { label: 'Facebook', href: '#', icon: 'facebook' },
    { label: 'X', href: '#', icon: 'x' },
    { label: 'Instagram', href: '#', icon: 'instagram' },
    { label: 'LinkedIn', href: '#', icon: 'linkedin' }
  ];

  readonly cin = 'U74120MH2012PLC237346';
  readonly companyName = 'AUGMONT ENTERPRISES LIMITED';
  readonly companyFormer = 'Formerly known as "Augmont Enterprises Private Limited"';
  readonly registeredOffice = '2nd, 201/A, 201/B, 203 Trade World, D wing, Kamala Mills Compound Lower Parel West, Mumbai, Maharashtra, 400013';
}
