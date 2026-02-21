import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-price-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './price-bar.component.html',
  styleUrl: './price-bar.component.scss'
})
export class PriceBarComponent {
  goldPrice = '15892.17';
  silverPrice = '255.75';
  goldTrend: 'up' | 'down' = 'up';
  silverTrend: 'up' | 'down' = 'up';
}
