export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'knits' | 'outerwear' | 'shirts' | 'trousers' | 'accessories';
  image: string;
  sizes: string[];
  details: string[];
  rating: number;
  fabricCare: string;
  isNew?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  shippingAddress: Address;
  billingAddress: Address;
  preferences: string[];
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Returned';
  shippingAddress: Address;
  paymentMethod: {
    type: string;
    last4: string;
  };
}

export interface Booking {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  date: string;
  time: string;
  type: 'Fitting' | 'Measurement' | 'Sartorial Consultation' | 'Fabric Selection';
  notes?: string;
  status: 'Pending' | 'Confirmed' | 'Rescheduled' | 'Completed' | 'Cancelled';
  createdAt: string;
}

