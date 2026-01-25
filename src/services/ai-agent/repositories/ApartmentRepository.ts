import { StringUtils } from "../utils/StringUtils";

export class ApartmentRepository {
  private apartmentsData: any;

  constructor(apartmentsData: any) {
    this.apartmentsData = apartmentsData;
  }

  findByName(name: string): any | null {
    const apartments = this.apartmentsData?.data?.data || [];

    console.log(apartments) 

    return (
      apartments.find((apt: any) => {
        const aptName = apt.name || "";
        const aptNumber = apt.number?.toString() || "";
        const aptId = apt.id?.toString() || "";
        
        // Busca exata por número ou ID
        if (aptNumber === name || aptId === name) {
          return true;
        }
        
        // Busca por nome ou número contendo o termo
        return (
          StringUtils.contains(aptName, name) ||
          StringUtils.contains(aptNumber, name)
        );
      }) || null
    );
  }

  getAll(): any[] {
    return this.apartmentsData?.data || [];
  }
}
