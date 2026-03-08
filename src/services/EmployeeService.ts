import { api } from './Api';
import { Employee } from '../types';

export const employeeService = {
  async getAll(): Promise<Employee[]> {
    const employees = await api.get<Employee[]>('/employees');
    return employees || [];
  },

  async getById(id: number): Promise<Employee | null> {
    return await api.get<Employee>(`/employees/${id}`);
  },

  async create(fullName: string, position: string, password: string): Promise<Employee | null> {
    return await api.post<Employee>('/employees', { fullName, position, password });
  },

  async update(id: number, fullName: string, position: string): Promise<Employee | null> {
    return await api.put<Employee>(`/employees/${id}`, { fullName, position });
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/employees/${id}`);
  },
};
