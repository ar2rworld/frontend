import { api } from './Api';
import { Task } from '../types';

export const taskService = {
  async getAll(): Promise<Task[]> {
    const tasks = await api.get<Task[]>('/tasks');
    return tasks || [];
  },

  async getByEmployeeId(employeeId: number): Promise<Task[]> {
    const tasks = await api.get<Task[]>(`/tasks/employee/${employeeId}`);
    return tasks || [];
  },

  async getById(id: number): Promise<Task | null> {
    return await api.get<Task>(`/tasks/${id}`);
  },

  async create(task: Partial<Task>): Promise<Task | null> {
    return await api.post<Task>('/tasks', task);
  },

  async update(id: number, task: Partial<Task>): Promise<Task | null> {
    return await api.put<Task>(`/tasks/${id}`, task);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
