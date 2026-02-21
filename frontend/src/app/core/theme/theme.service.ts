import { Injectable, signal, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private platformId = inject(PLATFORM_ID);
  
  // Initialize signal with a safe default for the server
  darkMode = signal<boolean>(true); 

  constructor() {
    // Only access localStorage if we are in the browser
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem('theme');
      const isDark = savedTheme === 'dark' || !savedTheme;
      this.darkMode.set(isDark);
    }

    // Effect to handle side-effects (DOM manipulation and persistence)
    effect(() => {
      const isDark = this.darkMode();
      
      if (isPlatformBrowser(this.platformId)) {
        document.documentElement.classList.toggle('dark-mode', isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      }
    });
  }

  toggleTheme() {
    this.darkMode.update(val => !val);
  }
}