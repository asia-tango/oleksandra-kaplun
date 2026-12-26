import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n';
import { ScrollReveal } from '../../core/scroll-reveal/scroll-reveal';
import { cardColumn } from './card-column';
import { workCards } from './work-cards';
import { WORK_PROJECTS } from './work-projects';

const WORK_COLUMNS = 3;

@Component({
  selector: 'app-selected-work',
  imports: [ScrollReveal],
  templateUrl: './selected-work.html',
  styleUrl: './selected-work.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectedWork {
  protected readonly i18n = inject(I18nService);
  protected readonly columns = WORK_COLUMNS;
  protected readonly cardColumn = cardColumn;

  private readonly projects = inject(WORK_PROJECTS);

  protected readonly cards = computed(() =>
    workCards(this.projects, this.i18n.dict().work.items),
  );
}
