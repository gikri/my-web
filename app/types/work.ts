export interface WorkTimelinePoint {
  point: [number, number, number],
  year: string,
  title: string,
  subtitle?: string,
  position: 'left' | 'right',
}
