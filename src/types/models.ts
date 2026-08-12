// ── Entities (mirror DB rows) ────────────────────────────────

export interface Staff {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

export interface Vehicle {
  id: number;
  name: string;
  plate_number: string;
  category: string;
  daily_rate: string; // knex returns decimal as string
  photo_path: string | null;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type RentalStatus = 'booked' | 'ongoing' | 'completed' | 'cancelled';

export interface Rental {
  id: number;
  vehicle_id: number;
  customer_name: string;
  customer_phone: string;
  start_date: string; // 'YYYY-MM-DD'
  end_date: string;
  total_amount: string;
  status: RentalStatus;
  created_at: Date;
  updated_at: Date;
}

// ── Request DTOs ─────────────────────────────────────────────

export interface LoginDto {
  email: string;
  password: string;
}

export interface CreateVehicleDto {
  name: string;
  plate_number: string;
  category: string;
  daily_rate: number;
}

export interface UpdateVehicleDto {
  name?: string;
  plate_number?: string;
  category?: string;
  daily_rate?: number;
}

export interface VehicleQueryDto {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
}

export interface CreateRentalDto {
  vehicle_id: number;
  customer_name: string;
  customer_phone: string;
  start_date: string;
  end_date: string;
  status?: RentalStatus;
}

export interface UpdateRentalDto {
  customer_name?: string;
  customer_phone?: string;
  start_date?: string;
  end_date?: string;
  status?: RentalStatus;
}

export interface RentalQueryDto {
  page?: number;
  limit?: number;
  vehicle_id?: number;
  status?: RentalStatus;
  start_date?: string;
  end_date?: string;
}

export interface ReportQueryDto {
  month: string; // YYYY-MM
  vehicle_id?: number;
}

// ── Response DTOs ────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface VehicleReportItem {
  id: number;
  name: string;
  total_bookings: number;
  days_rented: number;
  revenue: number;
}

export interface MonthlyReportResponse {
  month: string;
  vehicles: VehicleReportItem[];
  top_vehicle: VehicleReportItem | null;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
}
