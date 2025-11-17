// Cliente para conectar con tu backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('authToken');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();
 console.log('🌐 Making API request to:', url); // ← AGREGAR ESTO
  console.log('🔑 Token exists:', !!token); // ← AGREGAR ESTO
    // Crear headers de forma más segura
    const headers = new Headers();
    headers.set('Content-Type', 'application/json');
    
    // Agregar headers personalizados si existen
    if (options.headers) {
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => {
          headers.set(key, value);
        });
      } else if (Array.isArray(options.headers)) {
        options.headers.forEach(([key, value]) => {
          headers.set(key, value);
        });
      } else {
        Object.entries(options.headers).forEach(([key, value]) => {
          headers.set(key, value);
        });
      }
    }

    // Agregar token de autorización
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // 🔐 AUTH ENDPOINTS
  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(email: string, password: string, name: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async getUsers() {
    return this.request('/auth/users');
  }

  async updateUserRole(userId: string, role: string) {
    return this.request('/auth/update-role', {
      method: 'PATCH',
      body: JSON.stringify({ userId, role }),
    });
  }

  async disableUser(userId: string) {
    return this.request('/auth/disable', {
      method: 'PATCH',
      body: JSON.stringify({ userId }),
    });
  }

  // 📊 DATA INGESTION ENDPOINTS
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const token = this.getToken();
    const headers: HeadersInit = {};
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/ingest/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status}`);
    }

    return await response.json();
  }

  async sendToQueue(data: any) {
    return this.request('/ingest/queue', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // 🔍 DATA QUERY ENDPOINTS
  async getSensorData(tipo: string, limit: number = 100) {
    return this.request(`/query/sensor/${tipo}?limit=${limit}`);
  }

  async getSensorDataRange(tipo: string, startDate: string, endDate: string) {
    return this.request(`/query/sensor/${tipo}/range?start=${startDate}&end=${endDate}`);
  }

  // 📈 ANALYTICS ENDPOINTS
  async getSensorStats(tipo: string) {
    return this.request(`/analytics/${tipo}/estadisticas`);
  }

  async getSensorTrends(tipo: string, window: string = '1h') {
    return this.request(`/analytics/${tipo}/tendencias?window=${window}`);
  }

  async getSensorAnomalies(tipo: string) {
    return this.request(`/analytics/${tipo}/anomalias`);
  }

  // 📄 REPORTS ENDPOINTS
  async generateReport(tipo: string) {
    const token = this.getToken();
    const headers: HeadersInit = {};
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/reports/${tipo}/generar`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(`Report generation failed: ${response.status}`);
    }

    return await response.blob();
  }

  async listReports() {
    return this.request('/reports/list');
  }
}

export const apiClient = new ApiClient();