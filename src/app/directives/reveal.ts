import { DestroyRef, Directive, ElementRef, inject, signal } from '@angular/core';

// Mostra o elemento com uma entrada suave na primeira vez que ele aparece na tela
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal', '[class.reveal--in]': 'shown()' },
})
export class Reveal {
  protected readonly shown = signal(false);

  constructor() {
    if (!('IntersectionObserver' in window)) {
      this.shown.set(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        this.shown.set(true);
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}
