
import type {
  ExchangeRate,
  ExchangeRateResponse,
} from "../types/exchange";

const BASE_URL = "https://open.er-api.com/v6/latest";

interface CachedRates {
  base: string;
  rates: Record<string, number>;
  date: string;
  expiresAt: number;
}

// Menyimpan hasil API sementara agar tidak meminta data
// berulang kali setiap pengguna mengganti mata uang.
let cachedRates: CachedRates | null = null;

export async function fetchExchangeRate(
  base: string,
  target: string
): Promise<ExchangeRate> {
  const baseCode = base.trim().toUpperCase();
  const targetCode = target.trim().toUpperCase();

  if (!baseCode || !targetCode) {
    throw new Error("Kode mata uang tidak boleh kosong");
  }

  // Ambil data baru jika cache belum ada, mata uang dasar
  // berbeda, atau waktu cache sudah berakhir.
  if (
    !cachedRates ||
    cachedRates.base !== baseCode ||
    Date.now() >= cachedRates.expiresAt
  ) {
    const response = await fetch(
      `${BASE_URL}/${encodeURIComponent(baseCode)}`
    );

    if (!response.ok) {
      throw new Error(
        `Gagal mengambil kurs (status ${response.status})`
      );
    }

    const data: ExchangeRateResponse = await response.json();

    if (data.result !== "success") {
      throw new Error(
        `API kurs gagal: ${data["error-type"] ?? "Kesalahan tidak diketahui"}`
      );
    }

    if (
      !data.base_code ||
      !data.rates ||
      !data.time_last_update_utc
    ) {
      throw new Error("Format data kurs dari API tidak valid");
    }

    const updateDate = new Date(data.time_last_update_utc);

    if (Number.isNaN(updateDate.getTime())) {
      throw new Error("Tanggal pembaruan kurs tidak valid");
    }

    const nextUpdate = data.time_next_update_unix
      ? data.time_next_update_unix * 1000
      : Date.now() + 24 * 60 * 60 * 1000;

    cachedRates = {
      base: data.base_code.toUpperCase(),
      rates: data.rates,
      date: updateDate.toISOString().slice(0, 10),
      expiresAt: Math.max(Date.now() + 60_000, nextUpdate),
    };
  }

  const rate = cachedRates.rates[targetCode];

  if (typeof rate !== "number" || !Number.isFinite(rate)) {
    throw new Error(`Mata uang ${targetCode} tidak tersedia`);
  }

  return {
    base: cachedRates.base,
    target: targetCode,
    rate,
    date: cachedRates.date,
  };
}
