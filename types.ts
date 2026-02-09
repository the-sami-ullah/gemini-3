
export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed'
}

export interface Task {
  id: string;
  task_name: string;
  owner: string | null;
  deadline: string | null;
  status: TaskStatus;
}

export interface MeetingSummary {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  tasksByOwner: Record<string, number>;
  narrativeSummary: string;
}

export interface GeminiExtractionResponse {
  tasks: Omit<Task, 'id'>[];
}
