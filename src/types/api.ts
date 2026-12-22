// Bentuk umum response dari "server" (sama seperti di modul)
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}
