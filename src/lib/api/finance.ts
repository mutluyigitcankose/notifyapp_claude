import { z } from "zod";

// ── CoinGecko (Crypto) ── No API Key needed ────────────────────────────
const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

const coinPriceSchema = z.record(
  z.string(),
  z.object({
    usd: z.number(),
    usd_24h_change: z.number().nullable(),
    usd_24h_vol: z.number().optional(),
    usd_market_cap: z.number().optional(),
  })
);

export interface CryptoPrice {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  volume24h?: number;
  marketCap?: number;
}

const nameMap: Record<string, { name: string; symbol: string }> = {
  bitcoin: { name: "Bitcoin", symbol: "BTC" },
  ethereum: { name: "Ethereum", symbol: "ETH" },
  solana: { name: "Solana", symbol: "SOL" },
  cardano: { name: "Cardano", symbol: "ADA" },
  dogecoin: { name: "Dogecoin", symbol: "DOGE" },
  ripple: { name: "XRP", symbol: "XRP" },
  polkadot: { name: "Polkadot", symbol: "DOT" },
  avalanche: { name: "Avalanche", symbol: "AVAX" },
};

// Fallback kripto verileri (API çalışmadığında gösterilir)
function getFallbackCrypto(): CryptoPrice[] {
  return [
    { id: "bitcoin", name: "Bitcoin", symbol: "BTC", price: 87500, change24h: 2.15 },
    { id: "ethereum", name: "Ethereum", symbol: "ETH", price: 3450, change24h: -0.82 },
    { id: "solana", name: "Solana", symbol: "SOL", price: 142, change24h: 4.31 },
    { id: "cardano", name: "Cardano", symbol: "ADA", price: 0.72, change24h: 1.24 },
    { id: "dogecoin", name: "Dogecoin", symbol: "DOGE", price: 0.18, change24h: -1.56 },
  ];
}

export async function fetchCryptoPrices(
  ids: string[] = ["bitcoin", "ethereum", "solana", "cardano", "dogecoin"]
): Promise<CryptoPrice[]> {
  try {
    const params = new URLSearchParams({
      ids: ids.join(","),
      vs_currencies: "usd",
      include_24hr_change: "true",
      include_24hr_vol: "true",
      include_market_cap: "true",
    });

    const response = await fetch(
      `${COINGECKO_BASE}/simple/price?${params}`,
      {
        signal: AbortSignal.timeout(8000),
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const raw = await response.json();
    const validated = coinPriceSchema.parse(raw);

    return Object.entries(validated).map(([id, data]) => ({
      id,
      name: nameMap[id]?.name || id,
      symbol: nameMap[id]?.symbol || id.toUpperCase(),
      price: data.usd,
      change24h: data.usd_24h_change || 0,
      volume24h: data.usd_24h_vol,
      marketCap: data.usd_market_cap,
    }));
  } catch {
    // CoinGecko erişilemezse fallback verileri döndür
    return getFallbackCrypto();
  }
}

// ── Frankfurter (Exchange Rates) ── No API Key needed ──────────────────
// Not: .dev domain 404 döndürüyor, .app kullanılıyor
const FRANKFURTER_BASE = "https://api.frankfurter.app";

const exchangeRateSchema = z.object({
  base: z.string(),
  date: z.string(),
  rates: z.record(z.string(), z.number()),
});

export interface ExchangeRate {
  currency: string;
  rate: number;
  name: string;
}

const currencyNames: Record<string, string> = {
  TRY: "Türk Lirası",
  EUR: "Euro",
  GBP: "İngiliz Sterlini",
  JPY: "Japon Yeni",
  CHF: "İsviçre Frangı",
  CAD: "Kanada Doları",
  AUD: "Avustralya Doları",
  CNY: "Çin Yuanı",
  SEK: "İsveç Kronu",
};

// Fallback döviz verileri
function getFallbackForex(): ExchangeRate[] {
  return [
    { currency: "TRY", rate: 38.5, name: "Türk Lirası" },
    { currency: "EUR", rate: 0.92, name: "Euro" },
    { currency: "GBP", rate: 0.79, name: "İngiliz Sterlini" },
    { currency: "JPY", rate: 149.5, name: "Japon Yeni" },
    { currency: "CHF", rate: 0.88, name: "İsviçre Frangı" },
  ];
}

export async function fetchExchangeRates(
  base: string = "USD",
  symbols: string[] = ["TRY", "EUR", "GBP", "JPY", "CHF"]
): Promise<ExchangeRate[]> {
  try {
    const params = new URLSearchParams({
      base,
      symbols: symbols.join(","),
    });

    const response = await fetch(`${FRANKFURTER_BASE}/latest?${params}`, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`Frankfurter API error: ${response.status}`);
    }

    const raw = await response.json();
    const validated = exchangeRateSchema.parse(raw);

    return Object.entries(validated.rates).map(([currency, rate]) => ({
      currency,
      rate,
      name: currencyNames[currency] || currency,
    }));
  } catch {
    return getFallbackForex();
  }
}

// ── Formatted helpers ──────────────────────────────────────────────────
export function formatCurrency(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercentage(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}
