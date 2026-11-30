export interface PaymentCard {
  id: string;
  brand: 'mastercard' | 'visa';
  last4: string;
  expMonth: number;
  expYear: number;
  cvvMasked: string;
  status: 'active' | 'inactive';
  theme: 'dark' | 'orange';
}
