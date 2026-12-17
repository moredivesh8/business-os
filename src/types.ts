export type ChannelType = 'All' | 'Direct' | 'Paid' | 'Social' | 'Other';

export type SidebarPage =
  | 'Dashboard'
  | 'Revenue Analytics'
  | 'Journeys'
  | 'Performance'
  | 'Data Platform'
  | 'Settings'
  | 'Help';

export interface CampaignRow {
  id: string;
  no: number;
  name: string;
  subtitle: string;
  channel: Exclude<ChannelType, 'All'>;
  visitors: number;
  contacts: number;
  companies: number;
  leads: number;
  value: number;
  badgeColor: string;
  badgeLetter: string;
  conversionRate: number;
}

export interface MonthlyPoint {
  month: string;
  deals: number;
  revenue: number;
  highlightLabel?: string;
}

export interface ChannelRevenue {
  channel: Exclude<ChannelType, 'All'>;
  amount: number;
  color: string;
}

export interface AnomalyItem {
  id: string;
  metric: string;
  severity: 'positive' | 'warning';
  zScore: string;
  summary: string;
  recommendation: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  agentName?: string;
  content: string;
  timestamp: string;
}
