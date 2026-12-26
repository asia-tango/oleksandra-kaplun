import { InjectionToken } from '@angular/core';

export interface WorkLink {
  label: 'Code' | 'Live Demo';
  href: string;
  icon: 'github' | 'external';
}

export interface WorkProject {
  id: string;
  stack: string;
  links: readonly WorkLink[];
}

export const PROJECTS = [
  {
    id: 'ngrx-patterns-cookbook',
    stack: 'Angular · NgRx · RxJS',
    links: [
      {
        label: 'Code',
        href: 'https://github.com/asia-tango/ngrx-patterns-cookbook',
        icon: 'github',
      },
      {
        label: 'Live Demo',
        href: 'https://asia-tango.github.io/ngrx-patterns-cookbook/patterns/entity-adapter',
        icon: 'external',
      },
    ],
  },
  {
    id: 'radio-player',
    stack: 'Angular · Signals · Web Audio API',
    links: [
      { label: 'Code', href: 'https://github.com/asia-tango/radio-player', icon: 'github' },
      { label: 'Live Demo', href: 'https://redwave-fm.web.app/', icon: 'external' },
    ],
  },
  {
    id: 'portfolio-site',
    stack: 'Angular · Zoneless · Signal Forms',
    links: [
      { label: 'Code', href: 'https://github.com/asia-tango/oleksandra-kaplun', icon: 'github' },
    ],
  },
] as const satisfies readonly WorkProject[];

export type WorkProjectId = (typeof PROJECTS)[number]['id'];

export const WORK_PROJECTS = new InjectionToken<readonly WorkProject[]>('WORK_PROJECTS', {
  factory: () => PROJECTS,
});
