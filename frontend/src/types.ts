export type User = {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
};

export type EventItem = {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  imageUrl?: string | null;
  eventDatetime: string;
  ticketPrice: number;
  seatsAvailable: number;
};

export type Booking = {
  id: string;
  bookingRef: string;
  idempotencyKey?: string | null;
  tickets: number;
  unitPriceAtBooking?: number;
  totalPrice: number;
  bookingDatetime: string;
  status: 'CONFIRMED' | 'CANCELLED';
  event: EventItem;
};

export type View = 'discover' | 'bookings' | 'admin';

export type SortOption = 'soonest' | 'price-asc' | 'price-desc' | 'seats-desc';

export type EventFilters = {
  name: string;
  venue: string;
  category: string;
  maxPrice: string;
  from: string;
  to: string;
};
