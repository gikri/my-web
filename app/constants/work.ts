import { WorkTimelinePoint } from "../types";

export const WORK_TIMELINE: WorkTimelinePoint[] = [
  {
    year: '2001',
    title: 'Hello World!',
    subtitle: '출생 (Born)',
  },
  {
    year: '2020',
    title: 'Military',
    subtitle: '입대',
  },
  {
    year: '2022',
    title: 'First Job',
    subtitle: 'Frontend Developer',
  },
  {
    year: '2024',
    title: 'Freelancer',
    subtitle: 'Web App Developer',
  },
  {
    year: new Date().getFullYear().toString(),
    title: 'Next Chapter',
    subtitle: 'To Be Continued',
  }
];
