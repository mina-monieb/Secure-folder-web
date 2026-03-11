import axios from 'axios';
import type { AxiosInstance } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://3000-i8trypc8d3ncq1gk449e2-c25e1b6d.sg1.manus.computer';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export function useApi() {
  return apiClient;
}

export default apiClient;
