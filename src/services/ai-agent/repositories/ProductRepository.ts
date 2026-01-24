import { StringUtils } from "../utils/StringUtils";

export class ProductRepository {
  private productsData: any;

  constructor(productsData: any) {
    this.productsData = productsData;
  }

  findByName(name: string): any | null {
    const products = this.productsData?.data?.data?.products || [];

    console.log("Finding product by name:", name);
    console.log(products);

    return (
      products.find((product: any) =>
        StringUtils.contains(product.name || "", name),
      ) || null
    );
  }

  findSimilar(name: string): any[] {
    const products = this.productsData?.data?.data?.products || [];

    return products.filter((product: any) =>
      StringUtils.contains(product.name || "", name),
    );
  }

  getAll(): any[] {
    return this.productsData?.data?.data?.products || [];
  }
}
