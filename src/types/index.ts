// ── Project Types ──────────────────────────────────────────────────────
export interface Project {
  id: number;
  name: string;
  description: string | null;
  status: "active" | "paused" | "completed" | "archived";
  color: string;
  icon: string;
  progress: number;
  deadline: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Task Types ─────────────────────────────────────────────────────────
export interface Task {
  id: number;
  projectId: number | null;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  status: "todo" | "in_progress" | "done" | "cancelled";
  dueDate: string | null;
  completedAt: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
  projectName?: string | null;
  projectColor?: string | null;
}

// ── Habit Types ────────────────────────────────────────────────────────
export interface HabitLog {
  id: number;
  habitId: number;
  date: string;
  count: number;
  note: string | null;
}

export interface Habit {
  id: number;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  frequency: "daily" | "weekly" | "monthly";
  targetCount: number;
  isActive: boolean;
  recentLogs: HabitLog[];
  todayCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Note Types ─────────────────────────────────────────────────────────
export interface Note {
  id: number;
  title: string;
  content: string;
  isPinned: boolean;
  color: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ── Dashboard Stats ────────────────────────────────────────────────────
export interface DashboardStats {
  tasks: {
    todo: number;
    inProgress: number;
    done: number;
    cancelled: number;
    total: number;
  };
  projects: {
    active: number;
  };
  habits: {
    completedToday: number;
    totalActive: number;
  };
  notes: {
    total: number;
  };
  urgentTasks: Task[];
}

// ── Weather Types ──────────────────────────────────────────────────────
export interface WeatherCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
}

export interface WeatherDaily {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weather_code: number[];
  precipitation_probability_max: (number | null)[];
  sunrise: string[];
  sunset: string[];
}

export interface WeatherData {
  current: WeatherCurrent;
  daily: WeatherDaily;
}

// ── Finance Types ──────────────────────────────────────────────────────
export interface CryptoPrice {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  volume24h?: number;
  marketCap?: number;
}

export interface ExchangeRate {
  currency: string;
  rate: number;
  name: string;
}

export interface FinanceData {
  crypto: CryptoPrice[] | null;
  forex: ExchangeRate[] | null;
  updatedAt: string;
}

// ── News Types ─────────────────────────────────────────────────────────
export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
  score?: number;
  commentCount?: number;
}

// ── Quote Types ────────────────────────────────────────────────────────
export interface Quote {
  content: string;
  author: string;
  tags: string[];
}

// ── Fun Fact Types ────────────────────────────────────────────────────
export interface FunFact {
  text: string;
  source: string;
}
