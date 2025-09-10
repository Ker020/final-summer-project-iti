export interface MenuItem {
  id?: number;
  name: string;
  price: number;
  category: string;
  quantity: number;
  imageDataUrl?: string;
  discountPercent?: number; // 0-100
  showQuantity?: boolean; // whether to show quantity to users
}
