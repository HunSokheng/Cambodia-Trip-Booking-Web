export type ExistingApiCurrency = 'USD' | 'KHR';
export type ExistingApiBookingStatus = 'requested' | 'cancelled';
export type ExistingApiPaymentStatus = 'unpaid' | 'pending' | 'verified' | 'rejected';
export type ExistingApiTripStatus = 'draft' | 'published' | 'archived';

/** DTOs mirror inspected Node API/Supabase fields, not a live OpenAPI document. */
export interface ExistingDestinationDto {
  readonly id: string;
  readonly name: string;
  readonly khmer_name: string | null;
  readonly province: string;
  readonly category: string;
  readonly tagline: string | null;
  readonly description: string | null;
  readonly image_asset: string | null;
  readonly best_time_to_visit: string | null;
  readonly suggested_stay: string | null;
  readonly getting_there: string | null;
  readonly entry_info: string | null;
  readonly highlights: readonly string[];
  readonly travel_tips: readonly string[];
  readonly is_featured: boolean;
  readonly is_published: boolean;
}

export interface ExistingTripDto {
  readonly id: string;
  readonly destination_id: string;
  readonly title: string;
  readonly summary: string | null;
  readonly image_asset: string | null;
  readonly price_per_person: number;
  readonly currency: ExistingApiCurrency;
  readonly duration_label: string | null;
  readonly duration_days: number;
  readonly departure_point: string | null;
  readonly departure_time: string | null;
  readonly departure_weekdays: readonly number[];
  readonly max_group_size: number;
  readonly host_name: string | null;
  readonly host_bio: string | null;
  readonly languages: readonly string[];
  readonly included: readonly string[];
  readonly not_included: readonly string[];
  readonly itinerary: readonly {
    readonly time?: string;
    readonly title: string;
    readonly detail?: string;
  }[];
  readonly is_popular: boolean;
  readonly status: ExistingApiTripStatus;
}

export interface ExistingAuthTokensDto {
  readonly access_token: string;
  readonly refresh_token: string | null;
}

export interface ExistingRegistrationPendingDto {
  readonly requires_email_confirmation: true;
}

export interface ExistingFavoriteDto {
  readonly id: string;
  readonly created_at: string;
  readonly destination_id: string | null;
  readonly trip_id: string | null;
  readonly destinations?: Pick<
    ExistingDestinationDto,
    'id' | 'name' | 'province' | 'image_asset'
  > | null;
  readonly trips?: Pick<ExistingTripDto, 'id' | 'title' | 'destination_id' | 'image_asset'> | null;
}

export type ExistingFavoriteInput =
  | { readonly destination_id: string; readonly trip_id?: never }
  | { readonly trip_id: string; readonly destination_id?: never };

export type ExistingSupportTicketStatus = 'open' | 'in_progress' | 'resolved';

export interface ExistingSupportTicketDto {
  readonly id: string;
  readonly user_id: string;
  readonly subject: string;
  readonly message: string;
  readonly status: ExistingSupportTicketStatus;
  readonly admin_reply: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly profiles?: { readonly display_name: string; readonly contact_email: string } | null;
}

export interface ExistingNotificationDto {
  readonly id: string;
  readonly notification_type: 'booking' | 'payment' | 'support';
  readonly title: string;
  readonly message: string;
  readonly read_at: string | null;
  readonly created_at: string;
}

export interface ExistingSupportTicketCreateInput {
  readonly subject: string;
  readonly message: string;
}

export interface ExistingSupportTicketUpdateInput {
  readonly status?: ExistingSupportTicketStatus;
  readonly admin_reply?: string;
}

export interface ExistingAdminCustomerDto {
  readonly id: string;
  readonly display_name: string;
  readonly contact_email: string;
  readonly phone: string;
  readonly home_country: string;
  readonly created_at: string;
}

export interface ExistingProfileDto {
  readonly display_name: string;
  readonly phone: string;
  readonly contact_email: string;
  readonly home_country: string;
}

export interface ExistingBookingRequestDto {
  readonly id: string;
  readonly user_id: string;
  readonly trip_id: string;
  readonly departure_date: string;
  readonly travellers: number;
  readonly unit_price_snapshot: number;
  readonly total_amount_snapshot: number;
  readonly currency: ExistingApiCurrency;
  readonly status: ExistingApiBookingStatus;
  readonly payment_method: 'aba_khqr' | null;
  readonly payment_reference: string | null;
  readonly payment_status: ExistingApiPaymentStatus;
  readonly payment_submitted_at: string | null;
  readonly payment_verified_at: string | null;
  readonly payment_review_note: string;
}

export interface ExistingLoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface ExistingRegisterRequest extends ExistingLoginRequest {
  readonly fullName: string;
}

export interface ExistingPaymentReferenceRequest {
  readonly p_booking_id: string;
  readonly p_reference: string;
}

export interface ExistingPaymentReviewRequest {
  readonly p_booking_id: string;
  readonly p_approved: boolean;
  readonly p_note?: string;
}

export const EXISTING_API_CONTRACT = {
  health: {
    live: 'GET /health/live',
    ready: 'GET /health/ready',
  },
  catalog: {
    destinations: 'GET /v1/destinations',
    trips: 'GET /v1/trips',
  },
  identity: {
    login: 'POST /v1/login',
    register: 'POST /v1/register',
    refresh: 'POST /v1/refresh',
    logout: 'POST /v1/logout',
    profileRead: 'GET /v1/profile',
    profileSave: 'POST /v1/profile',
    currentRole: 'GET /v1/me/role',
  },
  customer: {
    bookings: 'GET /v1/bookings',
    favorites: 'GET /v1/favorites',
    addFavorite: 'POST /v1/favorites',
    removeFavorite: 'DELETE /v1/favorites/:id',
    requestBooking: 'POST /v1/bookings',
    cancelBooking: 'POST /v1/bookings/cancel',
    submitAbaReference: 'POST /v1/bookings/payment',
    notifications: 'GET /v1/notifications',
    markNotificationRead: 'PATCH /v1/notifications/:id',
    supportTickets: 'GET/POST /v1/support/tickets',
  },
  administration: {
    bookings: 'GET /v1/admin/bookings',
    customers: 'GET /v1/admin/customers',
    createCustomer: 'POST /v1/admin/customers',
    supportTickets: 'GET /v1/admin/support/tickets',
    supportTicketItem: 'PATCH /v1/admin/support/tickets/:id',
    reviewPayment: 'POST /v1/admin/bookings/payment',
    destinations: 'GET/POST /v1/admin/destinations',
    destinationItem: 'PATCH/DELETE /v1/admin/destinations/:id',
    trips: 'GET/POST /v1/admin/trips',
    tripItem: 'PATCH/DELETE /v1/admin/trips/:id',
  },
} as const;

/** Read-only candidates; no Angular integration is activated by this contract file. */
export const READ_ONLY_CANDIDATE_ENDPOINTS = [
  'GET /health/live',
  'GET /health/ready',
  'GET /v1/destinations',
  'GET /v1/trips',
] as const;

/** Identity and mutation endpoints stay disabled pending owner/security/API approval. */
export const DISABLED_TRANSACTIONAL_ENDPOINTS = [
  'POST /v1/login',
  'POST /v1/register',
  'POST /v1/refresh',
  'POST /v1/logout',
  'GET /v1/profile',
  'POST /v1/profile',
  'GET /v1/me/role',
  'GET /v1/bookings',
  'POST /v1/bookings',
  'POST /v1/bookings/cancel',
  'POST /v1/bookings/payment',
  'GET /v1/admin/bookings',
  'POST /v1/admin/bookings/payment',
  'POST /v1/admin/destinations',
  'PATCH /v1/admin/destinations/:id',
  'DELETE /v1/admin/destinations/:id',
  'POST /v1/admin/trips',
  'PATCH /v1/admin/trips/:id',
  'DELETE /v1/admin/trips/:id',
] as const;
