export const queryKeys = {
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: string) => [...queryKeys.products.lists(), filters] as const,
    categories: () => [...queryKeys.products.all, 'categories'] as const,
    detail: (id: string) => [...queryKeys.products.all, id] as const,
    availability: (id: string, qty: number) => [...queryKeys.products.all, 'availability', id, qty] as const,
  },
  payments: {
    all: ['payments'] as const,
    lists: () => [...queryKeys.payments.all, 'list'] as const,
    bySale: (saleId: string) => [...queryKeys.payments.all, 'by-sale', saleId] as const,
  },
  reservations: {
    all: ['reservations'] as const,
    lists: () => [...queryKeys.reservations.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.reservations.all, id] as const,
    payments: (id: string) => [...queryKeys.reservations.detail(id), 'payments'] as const,
    available: () => [...queryKeys.reservations.all, 'available'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    dailyRevenue: () => [...queryKeys.dashboard.all, 'daily-revenue'] as const,
    checkinToday: () => [...queryKeys.dashboard.all, 'checkin-today'] as const,
    checkoutToday: () => [...queryKeys.dashboard.all, 'checkout-today'] as const,
    guests: () => [...queryKeys.dashboard.all, 'guests'] as const,
  },
  cashbox: {
    all: ['cashbox'] as const,
    detail: (id: string) => [...queryKeys.cashbox.all, id] as const,
    transactions: (id: string, page?: number) => 
      page ? [...queryKeys.cashbox.detail(id), 'transactions', page] as const
           : [...queryKeys.cashbox.detail(id), 'transactions'] as const,
  },
  sales: {
    all: ['sales'] as const,
  },
  apartments: {
    all: ['apartments'] as const,
    list: (page: number) => [...queryKeys.apartments.all, page] as const,
  },
  accommodations: {
    all: ['accommodations'] as const,
  },
};