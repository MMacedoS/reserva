import { StringUtils } from "../utils/StringUtils";

export class CustomerRepository {
  private customersData: any;

  constructor(customersData: any) {
    this.customersData = customersData;
  }

  findByName(name: string): any | null {
    const customers = this.customersData?.data?.data || [];

    return (
      customers.find((customer: any) =>
        StringUtils.contains(customer.name || "", name),
      ) || null
    );
  }

  findAllByName(name: string): any[] {
    const customers = this.customersData?.data?.data || [];

    return customers.filter((customer: any) =>
      StringUtils.contains(customer.name || "", name),
    );
  }

  findByCpf(cpf: string): any | null {
    const customers = this.customersData?.data?.data || [];
    const cleanCpf = cpf.replace(/\D/g, "");

    return (
      customers.find((customer: any) => {
        const customerCpf = (customer.cpf || "").replace(/\D/g, "");
        return customerCpf === cleanCpf;
      }) || null
    );
  }

  findByCode(code: any): any | null {
    const customers = this.customersData?.data?.data || [];
    const cleanCode = code;

    return (
      customers.find((customer: any) => {
        const customerCode = customer.code;
        return customerCode == cleanCode;
      }) || null
    );
  }

  getAll(): any[] {
    return this.customersData?.data?.data || [];
  }
}
