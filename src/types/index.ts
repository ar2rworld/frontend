export interface Employee {
  id: number;
  fullName: string;
  position: string;
}

export interface Task {
  id: number;
  employeeId: number;
  title: string;
  description: string;
  startDate: string;
  deadline: string;
  completionPercentage: number;
  difficulty?: number;
  employee?: Employee;
  employeeName?: string;
  comments?: Comment[];
  files?: TaskFile[];
}

export interface Comment {
  id: number;
  taskId: number;
  text: string;
  createdAt: string;
  authorName?: string;
}

export interface TaskFile {
  id: number;
  taskId: number;
  fileName: string;
  filePath: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  fullName: string;
  position: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  employeeId: number;
  fullName: string;
  position: string;
}

export interface User {
  employeeId: string;
  fullName: string;
  position: string;
}
