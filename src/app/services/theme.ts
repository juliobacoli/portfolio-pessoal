import { Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const SWAP_MS = 350;
const BROWSER_BAR: Record<Theme, string> = { light: '#f4f7f8', dark: '#0d0d1a' };

@Injectable({ providedIn: 'root' })
export class ThemeService {
  // O tema inicial é aplicado pelo script do index.html, antes de a página aparecer
  private readonly _current = signal<Theme>(
    document.documentElement.dataset['theme'] === 'dark' ? 'dark' : 'light',
  );
  readonly current = this._current.asReadonly();
  private swapTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Sem escolha salva, acompanha a configuração do aparelho
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!this.readSaved()) this.apply(e.matches ? 'dark' : 'light');
    });
  }

  toggle() {
    const theme = this._current() === 'dark' ? 'light' : 'dark';
    this.apply(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // sem persistência; o tema vale só nesta visita
    }
  }

  private apply(theme: Theme) {
    const root = document.documentElement;
    root.classList.add('theme-swap');
    clearTimeout(this.swapTimer);
    this.swapTimer = setTimeout(() => root.classList.remove('theme-swap'), SWAP_MS);

    root.dataset['theme'] = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', BROWSER_BAR[theme]);
    this._current.set(theme);
  }

  // localStorage pode lançar exceção (aba anônima, storage bloqueado)
  private readSaved(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }
}
