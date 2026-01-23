import { StringUtils } from "../utils/StringUtils";

export class ApartmentRepository {
  private apartmentsData: any;

  constructor(apartmentsData: any) {
    this.apartmentsData = apartmentsData;
  }

  findByName(name: string): any | null {
    const apartments = this.apartmentsData?.data?.data || [];

    return (
      apartments.find((apt: any) => {
        const aptName = apt.name || "";
        const aptNumber = apt.number?.toString() || "";
        return (
          StringUtils.contains(aptName, name) ||
          aptNumber === name ||
          StringUtils.contains(aptNumber, name)
        );
      }) || null
    );
  }

  getAll(): any[] {
    return this.apartmentsData?.data?.data || [];
  }
}
