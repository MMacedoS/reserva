export interface AgentCommand {
  execute(): Promise<string>;
}

export interface CommandParser {
  canHandle(input: string): boolean;
  parse(input: string): AgentCommand | null;
}

export interface AgentResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

export interface AgentHooks {
  saveReservation: {
    mutateAsync: (data: any) => Promise<any>;
  };
  saveCustomer: {
    mutateAsync: (data: any) => Promise<any>;
  };
  addConsumption: {
    mutateAsync: (data: any) => Promise<any>;
  };
  apartments: {
    data?: {
      data: any[];
    };
  };
  customers: {
    data?: {
      data: any[];
    };
  };
  products: {
    data?: {
      data: {
        products: any[];
      };
    };
  };
  reservations: {
    data?: {
      data: any[];
    };
  };
  checkinReservation: {
    mutateAsync: (id: string | number) => Promise<any>;
  };
  checkoutReservation: {
    mutateAsync: (id: string | number) => Promise<any>;
  };
  confirmReservation: {
    mutateAsync: (id: string) => Promise<any>;
  };
  processPayment: {
    mutateAsync: (data: any) => Promise<any>;
  };
  cashbox: {
    cashbox: {
      id?: string;
      status?: string;
    } | null;
    isCashboxOpen: boolean;
  };
}

export interface CreateReservationParams {
  apartmentName: string;
  customerName: string;
  customerCode?: string;
  checkin?: string;
  checkout?: string;
  amount?: number;
}

export interface AddConsumptionParams {
  apartmentName: string;
  productName: string;
  quantity: number;
}

export interface CreateCustomerParams {
  name: string;
  phone?: string;
  email?: string;
  document?: string;
}

export interface QueryReservationParams {
  apartmentName: string;
}

export interface CheckinReservationParams {
  value?: string;
  key?: string;
}

export interface CheckoutReservationParams {
  apartmentName: string;
}

export interface ConfirmReservationParams {
  reservationId: string;
}

export interface AddPaymentParams {
  key?: string;
  value?: string;
  amount: number;
  method: string;
}
