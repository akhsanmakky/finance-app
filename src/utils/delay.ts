// Menunda eksekusi selama beberapa milidetik (mensimulasikan server yang lambat)
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
