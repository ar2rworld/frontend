import { LoginDto, RegisterDto, AuthResponse, User } from '../types';

const API_URL = 'http://localhost:5022/api';

export const authService = {
  async login(username: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password } as LoginDto),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    const data: AuthResponse = await response.json();

    localStorage.setItem('token', data.token);
    localStorage.setItem('employeeId', data.employeeId.toString());
    localStorage.setItem('fullName', data.fullName);
    localStorage.setItem('position', data.position);

    return data;
  },

  async register(fullName: string, position: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fullName, position, password } as RegisterDto),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }

    const data: AuthResponse = await response.json();

    localStorage.setItem('token', data.token);
    localStorage.setItem('employeeId', data.employeeId.toString());
    localStorage.setItem('fullName', data.fullName);
    localStorage.setItem('position', data.position);

    return data;
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('employeeId');
    localStorage.removeItem('fullName');
    localStorage.removeItem('position');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  getCurrentUser(): User | null {
    const employeeId = localStorage.getItem('employeeId');
    const fullName = localStorage.getItem('fullName');
    const position = localStorage.getItem('position');

    if (!employeeId || !fullName || !position) {
      return null;
    }

    return {
      employeeId,
      fullName,
      position,
    };
  },

  async getCurrentUserFromApi(): Promise<User | null> {
    const token = this.getToken();
    if (!token) return null;

    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      this.logout();
      return null;
    }

    return await response.json();
  },
};