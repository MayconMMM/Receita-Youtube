
export interface Channel {
  id: string;
  name: string;
  color: string;
  country: string;
  imageUrl?: string;
}

export interface RevenueEntry {
  id: string;
  channelId: string;
  amountUsd: number;
  date: string; // YYYY-MM-DD
  exchangeRate: number;
}

export interface DashboardStats {
  totalUsdMonthly: number;
  totalBrlMonthly: number;
  totalUsdToday: number;
  totalBrlToday: number;
  currentRate: number;
}
