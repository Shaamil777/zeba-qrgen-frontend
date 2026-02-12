export interface User {
  id: number;
  email: string;
  full_name: string | null;
  is_admin: boolean;
  created_at: string;
}

export interface QRCode {
  id: number;
  name: string;
  location: string;
  company_name: string | null;
  phone_number: string | null;
  description: string | null;
  logo_path: string | null;
  is_active: boolean;
  created_at: string;
  scan_count: number;
}

export interface ScanLog {
  id: number;
  qr_code_id: number;
  qr_name: string | null;
  qr_location: string | null;
  timestamp: string;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  city: string | null;
  country: string | null;
}

export interface Analytics {
  total_scans: number;
  total_qr_codes: number;
  scans_by_date: { date: string; count: number }[];
  scans_by_location: { location: string; count: number }[];
  scans_by_device: { device_type: string; count: number }[];
  recent_scans: ScanLog[];
}

export interface QRCodeFormData {
  name: string;
  location: string;
  company_name: string;
  phone_number: string;
  description: string;
}
