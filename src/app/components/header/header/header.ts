import { Component, ElementRef, Injector, afterNextRender, inject, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Lang, LanguageService } from '../../../services/language';
import { ThemeService } from '../../../services/theme';

@Component({
  selector: 'app-header',
  imports: [TranslateModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  brandName = input<string>('');

  protected readonly langs: Lang[] = ['pt', 'en'];
  protected readonly theme = inject(ThemeService);
  private readonly language = inject(LanguageService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly currentLang = this.language.current;

  switchLang(lang: Lang) {
    this.language.use(lang);

    // No celular só aparece o outro idioma: o foco passa para o botão que ficou visível
    afterNextRender(
      () => {
        const buttons = [...this.host.nativeElement.querySelectorAll<HTMLElement>('[data-lang]')];
        const hidden = buttons.some((b) => getComputedStyle(b).display === 'none');
        if (hidden) buttons.find((b) => b.dataset['lang'] !== lang)?.focus();
      },
      { injector: this.injector },
    );
  }
}
