import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, viewChild } from '@angular/core';
import { Project } from '../../services/projects';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-project-card',
  imports: [TranslateModule],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  project = input.required<Project>();
  protected readonly domain = computed(() => new URL(this.project().url).hostname.replace(/^www\./, ''));

  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private onScreen = false;
  private active = false;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const video = this.video()?.nativeElement;
      if (!video || !('IntersectionObserver' in window)) return;

      const observer = new IntersectionObserver(
        (entries) => {
          this.onScreen = entries[entries.length - 1].isIntersecting;
          this.updatePlayback();
        },
        { threshold: 0.3 },
      );
      observer.observe(video);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  // Mouse em cima ou foco do teclado
  setActive(active: boolean) {
    this.active = active;
    this.updatePlayback();
  }

  // Toca sozinho enquanto está na tela; com "reduzir movimento", só quando a pessoa interage
  private updatePlayback() {
    const video = this.video()?.nativeElement;
    if (!video) return;

    if (this.reducedMotion.matches ? this.active : this.onScreen) {
      video.play().catch(() => {
        // O navegador pode bloquear (ex.: economia de bateria); o poster continua visível
      });
    } else {
      video.pause();
    }
  }
}
