export function parsePriceText(priceText: string): number {
  const amount = priceText.replace(/^Rs\.\s*/, "").replace(/,/g, "");
  const price = Number(amount);
  if (!Number.isFinite(price)) {
    throw new Error(`Could not parse the displayed price "${priceText}".`);
  }

  return price;
}
