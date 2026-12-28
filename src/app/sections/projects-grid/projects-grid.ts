import { Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ProjectsService } from '../../services/projects';
import { ProjectCard } from '../../components/project-card/project-card';
import { Reveal } from '../../directives/reveal';

@Component({
  selector: 'app-projects-grid',
  imports: [ProjectCard, Reveal, TranslateModule],
  templateUrl: './projects-grid.html',
  styleUrl: './projects-grid.scss',
})
export class ProjectsGrid {
  protected projectsService = inject(ProjectsService);
}
