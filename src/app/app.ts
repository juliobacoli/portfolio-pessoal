import { Component, inject, OnInit } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Header } from './components/header/header/header';
import { HeroSection } from './sections/hero-section/hero-section';
import { ProjectsGrid } from './sections/projects-grid/projects-grid';
import { ContactSection } from './sections/contact-section/contact-section';
import { Footer } from './components/footer/footer/footer';
import { MetricsService } from './services/metrics';

@Component({
  selector: 'app-root',
  imports: [Header, HeroSection, ProjectsGrid, ContactSection, Footer, TranslateModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private metricsService = inject(MetricsService);

  ngOnInit() {
    this.metricsService.trackVisit();
  }
}
