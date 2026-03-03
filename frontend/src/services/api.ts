import axios, { AxiosInstance } from 'axios';
import { LoginRequest, LoginResponse, SimulationReport, WhaleSimulationStats } from '../types/api.types';

class ApiClient {
  private client: AxiosInstance;
  private baseURL = 'http://localhost:3000/api'; // Ajustar conforme necessário

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para adicionar token JWT
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Interceptor para tratar erros
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('access_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // ============= AUTH =============
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  }

  async register(email: string, password: string): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/register', {
      email,
      password,
    });
    return response.data;
  }

  // ============= PAPER TRADING =============
  async getWhaleStats(whaleId: number): Promise<WhaleSimulationStats> {
    const response = await this.client.get<WhaleSimulationStats>(
      `/paper-trading/whale/${whaleId}/stats`
    );
    return response.data;
  }

  async getAllWhalesStats(): Promise<WhaleSimulationStats[]> {
    const response = await this.client.get<WhaleSimulationStats[]>(
      '/paper-trading/all-stats'
    );
    return response.data;
  }

  async getSimulationReport(): Promise<SimulationReport> {
    const response = await this.client.get<SimulationReport>(
      '/paper-trading/report'
    );
    return response.data;
  }

  async resetWhaleHistory(whaleId: number): Promise<{ message: string }> {
    const response = await this.client.post<{ message: string }>(
      `/paper-trading/reset/${whaleId}`
    );
    return response.data;
  }

  async resetAllHistory(): Promise<{ message: string }> {
    const response = await this.client.post<{ message: string }>(
      '/paper-trading/reset-all'
    );
    return response.data;
  }

  // ============= UTILITIES =============
  setToken(token: string): void {
    localStorage.setItem('access_token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  removeToken(): void {
    localStorage.removeItem('access_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const apiClient = new ApiClient();

