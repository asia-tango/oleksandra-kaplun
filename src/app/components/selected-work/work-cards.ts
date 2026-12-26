import { WorkProject } from './work-projects';

export interface WorkText {
  name: string;
  fact: string;
}

export function workCards(
  projects: readonly WorkProject[],
  texts: Readonly<Record<string, WorkText>>,
) {
  return projects.map((project) => ({ ...project, ...texts[project.id] }));
}
