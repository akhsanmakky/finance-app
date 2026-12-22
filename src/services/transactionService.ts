import { initialTransactions } from "../constants/data";
import type { Transaction } from "../constants/types";
import type { ApiResponse } from "../types/api";
import { delay } from "../utils/delay";

// Ubah ke true untuk mencoba tampilan error saat demo
const SIMULATE_FAIL = false;

// Mensimulasikan pengambilan data dari server.
// Promise dibuat manual: resolve() kalau berhasil, reject() kalau gagal.
export function fetchTransactions(
  shouldFail: boolean = SIMULATE_FAIL
): Promise<ApiResponse<Transaction[]>> {
  return new Promise((resolve, reject) => {
    delay(1500).then(() => {
      if (shouldFail) {
        reject(new Error("Server tidak merespons"));
      } else {
        resolve({
          success: true,
          data: initialTransactions,
          message: "Data berhasil diambil",
        });
      }
    });
  });
}
