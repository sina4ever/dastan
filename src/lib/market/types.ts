import type { CategoryId } from "@/lib/market/catalog";

export type User = {
  id: string;
  name: string;
  phone: string;
  city: string;
  joinedAt: number;
};

export type Listing = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: CategoryId;
  city: string;
  area: string;
  image: string;
  unit: string;
  sellerId: string;
  createdAt: number;
  sold: boolean;
};

export type ListingInput = {
  title: string;
  description: string;
  price: number;
  category: CategoryId;
  city: string;
  area: string;
  image: string;
  unit: string;
};
