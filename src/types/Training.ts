export interface Training {
  id: number;
  name: string;
  instructorName: string;
  duration: string;
  enrolledCount: number;
}

export interface CreateTrainingRequest {
  name: string;
  instructorName: string;
  duration: string;
}
