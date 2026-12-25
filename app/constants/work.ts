import { WorkTimelinePoint } from "../types";

export const WORK_TIMELINE: WorkTimelinePoint[] = [
  {
    year: '2001',
    point: [0, 0, 0],
    title: 'Hello World!',
    subtitle: '출생 (Born)',
  },
  {
    year: '2020',
    point: [-2.5, -0.8, -4],
    title: 'Military',
    subtitle: '입대',
  },
  {
    year: '2022',
    point: [2, 0.6, -7],
    title: 'First Job',
    subtitle: 'Frontend Developer',
  },
  {
    year: '2024',
    point: [-2, -1, -12],
    title: 'Freelancer',
    subtitle: 'Web App Developer',
  },
  {
    year: new Date().getFullYear().toString(),
    point: [1, 0, -16],
    title: 'Next Chapter',
    subtitle: 'To Be Continued',
  }
];
