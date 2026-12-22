
export interface ExchangeRate {
  base: string;
  target: string;
  rate: number;
  date: string;
}

export interface ExchangeRateResponse {
  result: "success" | "error";
  base_code?: string;
  time_last_update_utc?: string;
  time_next_update_unix?: number;
  rates?: Record<string, number>;
  "error-type"?: string;
}
