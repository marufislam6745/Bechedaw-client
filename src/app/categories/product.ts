
export interface IProduct {
  id: string;
  title: string;
  description?: string;
  price: number;
  category: string;
  image: string;
  condition?: string;
  location?: string;
  sellerId?: string;
  sellerName?: string;
  companyName?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface IProductResponse {
  success: boolean;
  message: string;
  data: IProduct[];
}
