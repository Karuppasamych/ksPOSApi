import api from './client'

export const authApi = {
  login: (email: string, password: string, tenantSlug: string) =>
    api.post('/auth/login', { email, password, tenantSlug }) as Promise<{ access_token: string; user: any }>,
  register: (data: any) => api.post('/auth/register', data) as Promise<{ access_token: string; user: any }>,
  me: () => api.get('/auth/me') as Promise<any>,
}

export const categoriesApi = {
  list: () => api.get('/categories') as Promise<any[]>,
  create: (data: any) => api.post('/categories', data),
  update: (id: string, data: any) => api.put(`/categories/${id}`, data),
  remove: (id: string) => api.delete(`/categories/${id}`),
}

export const productsApi = {
  list: (params?: { categoryId?: string; search?: string }) => api.get('/products', { params }) as Promise<any[]>,
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  remove: (id: string) => api.delete(`/products/${id}`),
}

export const customersApi = {
  list: (search?: string) => api.get('/customers', { params: { search } }) as Promise<any[]>,
  create: (data: any) => api.post('/customers', data),
}

export const ordersApi = {
  list: (params?: any) => api.get('/orders', { params }) as Promise<any[]>,
  get: (id: string) => api.get(`/orders/${id}`) as Promise<any>,
  create: (data: any) => api.post('/orders', data) as Promise<any>,
  refund: (id: string, reason?: string) => api.post(`/orders/${id}/refund`, { reason }),
}

export const inventoryApi = {
  list: (branchId?: string) => api.get('/inventory', { params: { branchId } }) as Promise<any[]>,
  adjust: (data: any) => api.post('/inventory/adjust', data),
  lowStock: (branchId: string) => api.get('/inventory/low-stock', { params: { branchId } }) as Promise<any[]>,
}

export const reportsApi = {
  salesSummary: (params?: any) => api.get('/reports/sales-summary', { params }) as Promise<any>,
  topProducts: (params?: any) => api.get('/reports/top-products', { params }) as Promise<any[]>,
  dailySales: (params?: any) => api.get('/reports/daily-sales', { params }) as Promise<any[]>,
}

export const cashRegistersApi = {
  list: (branchId?: string) => api.get('/cash-registers', { params: { branchId } }) as Promise<any[]>,
  current: (branchId: string) => api.get('/cash-registers/current', { params: { branchId } }) as Promise<any>,
  open: (data: any) => api.post('/cash-registers/open', data),
  close: (id: string, data: any) => api.put(`/cash-registers/${id}/close`, data),
}

export const branchesApi = {
  list: () => api.get('/branches') as Promise<any[]>,
}
