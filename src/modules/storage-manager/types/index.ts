/**
 * Additional types for StorageManager module
 *
 * Export any custom types, interfaces, or type utilities here
 */

// Example: Custom response types
export interface StorageManagerResponse {
  success: boolean;
  data?: unknown;
  message?: string;
}

// Example: Custom filter types
export interface StorageManagerFilters {
  search?: string;
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
}
