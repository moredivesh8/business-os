import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  LineChart,
  GitFork,
  Gauge,
  Database,
  Settings,
  HelpCircle,
  Search,
  MoreVertical,
  Bot,
  ChevronDown,
  Sparkles,
  Plus,
} from 'lucide-react';
import {
  INITIAL_ANOMALIES,
  INITIAL_CAMPAIGNS,
  INITIAL_CHANNEL_REVENUE,
  MONTHLY_SERIES,
} from './data/mockTelemetry';
import { CampaignRow, ChannelRevenue, ChannelType, SidebarPage } from './types';
import { DealsRevenueChart } from './components/DealsRevenueChart';
import { RevenueDonut } from './components/RevenueDonut';
import { AgentDrawer } from './components/AgentDrawer';
import {
  DataPlatformPage,
  JourneysPage,
  PerformancePage,
  RevenueAnalyticsPage,
} from './components/BusinessPages';
import { AIProviderMode } from './utils/googleAi';

const LIVE_STORAGE_KEY = 'businessos_live_campaigns_v1';
const SETTINGS_KEY = 'businessos_ai_settings_v1';

export default function App() {
  const [dataMode, setDataMode] = useState<'demo' | 'live'>('demo');
  const [activePage, setActivePage] = useState<SidebarPage>('Dashboard');
  const [channelFilter, setChannelFilter] = useState<ChannelType>('All');
  const [search, setSearch] = useState('');

  const [demoCampaigns, setDemoCampaigns] = useState<CampaignRow[]>(INITIAL_CAMPAIGNS);
  const [liveCampaigns, setLiveCampaigns] = useState<CampaignRow[]>(() => {
    try {
      const saved = localStorage.getItem(LIVE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [selectedCampaign, setSelectedCampaign] = useState<CampaignRow | null>(null);
  const [agentOpen, setAgentOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);

  const [kaggleUrl, setKaggleUrl] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}').kaggleUrl || '';
    } catch {
      return '';
    }
  });
  const [googleApiKey, setGoogleApiKey] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}').googleApiKey || '';
    } catch {
      return '';
    }
  });
  const [aiProvider, setAiProvider] = useState<AIProviderMode>(() => {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}').aiProvider || 'auto';
    } catch {
      return 'auto';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ kaggleUrl, googleApiKey, aiProvider })
      );
    } catch {
      // ignore
    }
  }, [kaggleUrl, googleApiKey, aiProvider]);

  useEffect(() => {
    try {
      localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify(liveCampaigns));
    } catch {
      // ignore
    }
  }, [liveCampaigns]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => setBackendOnline(r.ok))
      .catch(() => setBackendOnline(false));
  }, []);

  const campaigns = dataMode === 'demo' ? demoCampaigns : liveCampaigns;
  const setActiveCampaigns = (rows: CampaignRow[]) => {
    if (dataMode === 'demo') setDemoCampaigns(rows);
    else setLiveCampaigns(rows);
  };

  const addCampaign = (row: CampaignRow) => {
    if (dataMode === 'demo') setDemoCampaigns((prev) => [...prev, row]);
    else setLiveCampaigns((prev) => [...prev, row]);
  };

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (channelFilter !== 'All' && c.channel !== channelFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.channel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [campaigns, channelFilter, search]);

  const activeChannels: ChannelRevenue[] = useMemo(() => {
    if (dataMode === 'demo' && demoCampaigns === INITIAL_CAMPAIGNS) {
      return INITIAL_CHANNEL_REVENUE;
    }
    const colors: Record<ChannelRevenue['channel'], string> = {
      Direct: '#86EFAC',
      Paid: '#22D3EE',
      Social: '#5EEAD4',
      Other: '#6366F1',
    };
    return (['Direct', 'Paid', 'Social', 'Other'] as const).map((ch) => ({
      channel: ch,
      amount: campaigns
        .filter((c) => c.channel === ch)
        .reduce((s, c) => s + c.value * 20, 0),
      color: colors[ch],
    }));
  }, [dataMode, demoCampaigns, campaigns]);

  const kpis = useMemo(() => {
    if (dataMode === 'demo' && demoCampaigns === INITIAL_CAMPAIGNS) {
      return { visitors: 30794, contacts: 1983, deals: 57.0, revenue: 10622.21 };
    }
    return {
      visitors: campaigns.reduce((s, c) => s + c.visitors, 0),
      contacts: campaigns.reduce((s, c) => s + c.contacts, 0),
      deals: campaigns.reduce((s, c) => s + c.leads, 0),
      revenue: campaigns.reduce((s, c) => s + c.value * 20, 0),
    };
  }, [dataMode, demoCampaigns, campaigns]);

  const navItems: { label: SidebarPage; icon: React.ReactNode }[] = [
    { label: 'Dashboard', icon: <LayoutGrid className="w-4 h-4" /> },
    { label: 'Revenue Analytics', icon: <LineChart className="w-4 h-4" /> },
    { label: 'Journeys', icon: <GitFork className="w-4 h-4" /> },
    { label: 'Performance', icon: <Gauge className="w-4 h-4" /> },
    { label: 'Data Platform', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#070D0B] text-[#E6F4F1] flex">
      <aside className="hidden lg:flex w-60 shrink-0 bg-[#0A1210] border-r border-[rgba(94,234,212,0.1)] flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle cx="14" cy="14" r="10" stroke="#6EE7B7" strokeWidth="1.8" strokeOpacity="0.4" />
              <path
                d="M14 5C17 9 17 19 14 23M5 14C9 11 19 11 23 14M8 8C12 10 16 18 20 20"
                stroke="#6EE7B7"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <div className="text-sm font-bold tracking-wider text-[#E6F4F1]">BUSINESSOS</div>
              <div className="text-[10px] font-mono text-emerald-300/80">UNIFYDATA ENGINE</div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activePage === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => setActivePage(item.label)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#114232] to-[#0E261E] text-[#E6F4F1] border border-emerald-400/25 shadow-lg shadow-emerald-950/40'
                      : 'text-[#89A59E] hover:text-[#E6F4F1] hover:bg-[#101C18]'
                  }`}
                >
                  <span className={active ? 'text-[#6EE7B7]' : 'text-[#6E8A82]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[rgba(94,234,212,0.08)]">
          <button
            onClick={() => setActivePage('Data Platform')}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] text-[#89A59E] hover:text-[#E6F4F1] hover:bg-[#101C18]"
          >
            <Settings className="w-4 h-4 text-[#6E8A82]" />
            <span>Google API & Settings</span>
          </button>
          <button
            onClick={() => setAgentOpen(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] text-[#89A59E] hover:text-[#E6F4F1] hover:bg-[#101C18]"
          >
            <HelpCircle className="w-4 h-4 text-[#6E8A82]" />
            <span>AI Help & Briefs</span>
          </button>

          <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#0F1815] border border-[rgba(94,234,212,0.1)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-300 to-cyan-400 text-[#05211B] flex items-center justify-center text-xs font-bold shrink-0">
                DM
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#E6F4F1] truncate">Divesh More</div>
                <div className="text-[10px] text-[#6E8A82] truncate">divesh.online</div>
              </div>
            </div>
            <MoreVertical className="w-3.5 h-3.5 text-[#6E8A82]" />
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(94,234,212,0.08)]">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#E6F4F1]">{activePage}</h1>

            <div className="inline-flex items-center p-1 rounded-xl bg-[#0F1815] border border-[rgba(94,234,212,0.16)]">
              <button
                onClick={() => setDataMode('demo')}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  dataMode === 'demo'
                    ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/35'
                    : 'text-[#89A59E] hover:text-[#E6F4F1]'
                }`}
              >
                Demo Data
              </button>
              <button
                onClick={() => setDataMode('live')}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  dataMode === 'live'
                    ? 'bg-emerald-400 text-[#05211B] font-semibold'
                    : 'text-[#89A59E] hover:text-[#E6F4F1]'
                }`}
              >
                Live App
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F1815] border border-[rgba(94,234,212,0.12)]">
              <Search className="w-4 h-4 text-[#6E8A82]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campaigns..."
                className="bg-transparent text-xs text-[#E6F4F1] placeholder:text-[#6E8A82] outline-none w-32 sm:w-48"
              />
            </div>

            <button
              onClick={() => setActivePage('Data Platform')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F1815] hover:bg-[#15241F] border border-[rgba(94,234,212,0.16)] text-xs text-emerald-300"
              title="Configure Google Gemini API"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{googleApiKey.trim() ? 'Gemini Connected' : 'Google API'}</span>
            </button>

            <button
              onClick={() => setAgentOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#6EE7B7] to-[#34D399] hover:opacity-95 text-[#05211B] text-xs font-semibold shadow-lg shadow-emerald-950/50 transition-opacity"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AI Agent</span>
            </button>
          </div>
        </header>

        <div className="flex lg:hidden gap-2 px-6 py-2.5 overflow-x-auto border-b border-[rgba(94,234,212,0.08)]">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => setActivePage(item.label)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap ${
                activePage === item.label
                  ? 'bg-[#114232] text-[#6EE7B7]'
                  : 'text-[#89A59E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-6 space-y-6">
          {activePage === 'Dashboard' && (
            <>
              {dataMode === 'live' && campaigns.length === 0 && (
                <div className="p-5 rounded-2xl bg-[#0F1815] border border-emerald-400/25 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-[#E6F4F1]">
                      Live Workspace Active (Clean Slate)
                    </div>
                    <p className="text-xs text-[#9BB5AE] mt-1">
                      Add your real campaigns or upload a CSV in Data Platform, or switch back to Demo Data anytime.
                    </p>
                  </div>
                  <button
                    onClick={() => setActivePage('Data Platform')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 text-[#05211B] text-xs font-semibold"
                  >
                    <Plus className="w-4 h-4" /> Add Campaign / CSV
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-5 grid grid-cols-2 gap-4">
                  <div
                    className="rounded-2xl p-4 flex flex-col justify-between shadow-lg shadow-emerald-950/40"
                    style={{
                      background:
                        'linear-gradient(135deg, #CCFBF1 0%, #A7F3D0 48%, #6EE7B7 100%)',
                    }}
                  >
                    <div className="flex items-center justify-between text-[#062E24]">
                      <span className="text-xs font-semibold">Visitors</span>
                      <MoreVertical className="w-3.5 h-3.5 opacity-60" />
                    </div>
                    <div className="my-2 text-2xl sm:text-3xl font-bold text-[#041E17] tracking-tight">
                      {kpis.visitors.toLocaleString()}
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#062E24]/15 text-[11px] font-mono font-semibold text-[#041E17]">
                        {dataMode === 'demo' ? '+22%' : `${campaigns.length} sources`}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl p-4 bg-[#0F1815] border border-[rgba(94,234,212,0.12)] flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#9BB5AE]">
                      <span className="text-xs font-medium">Contacts</span>
                      <MoreVertical className="w-3.5 h-3.5 opacity-50" />
                    </div>
                    <div className="my-2 text-2xl sm:text-3xl font-bold text-[#E6F4F1] tracking-tight">
                      {kpis.contacts.toLocaleString()}
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-400/20 text-[11px] font-mono font-semibold text-emerald-300">
                        +21%
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl p-4 bg-[#0F1815] border border-[rgba(94,234,212,0.12)] flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#9BB5AE]">
                      <span className="text-xs font-medium">Attributable Deals</span>
                      <MoreVertical className="w-3.5 h-3.5 opacity-50" />
                    </div>
                    <div className="my-2 text-2xl sm:text-3xl font-bold text-[#E6F4F1] tracking-tight">
                      {kpis.deals.toFixed(1)}
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-400/20 text-[11px] font-mono font-semibold text-emerald-300">
                        +12.6%
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl p-4 bg-[#0F1815] border border-[rgba(94,234,212,0.12)] flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#9BB5AE]">
                      <span className="text-xs font-medium">Revenue</span>
                      <MoreVertical className="w-3.5 h-3.5 opacity-50" />
                    </div>
                    <div className="my-2 text-2xl sm:text-[26px] font-bold text-[#E6F4F1] tracking-tight font-mono">
                      $
                      {kpis.revenue.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-400/20 text-[11px] font-mono font-semibold text-emerald-300">
                        +15.2%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-7">
                  <DealsRevenueChart data={MONTHLY_SERIES} />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-8 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.12)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h2 className="text-[15px] font-semibold text-[#E6F4F1]">
                      Campaign Performance
                    </h2>

                    <div className="relative">
                      <select
                        value={channelFilter}
                        onChange={(e) => setChannelFilter(e.target.value as ChannelType)}
                        className="appearance-none bg-[#15221E] border border-[rgba(94,234,212,0.18)] rounded-xl pl-3 pr-8 py-1.5 text-xs text-[#E6F4F1] outline-none cursor-pointer"
                      >
                        <option value="All">Channels: All</option>
                        <option value="Direct">Channels: Direct</option>
                        <option value="Paid">Channels: Paid</option>
                        <option value="Social">Channels: Social</option>
                        <option value="Other">Channels: Other</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#9BB5AE] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-[10px] font-mono uppercase tracking-wider text-[#6E8A82] border-b border-[rgba(94,234,212,0.08)]">
                          <th className="py-2.5 pr-3">NO.</th>
                          <th className="py-2.5 pr-4">CAMPAIGN</th>
                          <th className="py-2.5 px-3">VISITORS</th>
                          <th className="py-2.5 px-3">CONTACTS</th>
                          <th className="py-2.5 px-3">COMPANIES</th>
                          <th className="py-2.5 px-3">LEADS</th>
                          <th className="py-2.5 pl-3 text-right">VALUE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(94,234,212,0.06)] text-xs">
                        {filteredCampaigns.map((row) => (
                          <tr
                            key={row.id}
                            onClick={() => setSelectedCampaign(row)}
                            className="hover:bg-[#14221D] cursor-pointer transition-colors"
                          >
                            <td className="py-3 pr-3 font-mono text-[#6E8A82]">{row.no}</td>
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-[#05211B] shrink-0"
                                  style={{ backgroundColor: row.badgeColor }}
                                >
                                  {row.badgeLetter}
                                </div>
                                <div>
                                  <div className="font-semibold text-[#E6F4F1]">{row.name}</div>
                                  <div className="text-[11px] text-[#6E8A82]">{row.subtitle}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono text-[#CBE2DC]">
                              {row.visitors.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 font-mono text-[#CBE2DC]">
                              {row.contacts.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 font-mono text-[#CBE2DC]">
                              {row.companies}
                            </td>
                            <td className="py-3 px-3 font-mono font-semibold text-[#E6F4F1]">
                              {row.leads.toFixed(1)}
                            </td>
                            <td className="py-3 pl-3 text-right font-mono font-semibold text-[#22D3EE]">
                              ${row.value.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="xl:col-span-4">
                  <RevenueDonut
                    channels={activeChannels}
                    onSelectChannel={(ch) =>
                      setChannelFilter((prev) => (prev === ch ? 'All' : ch))
                    }
                  />
                </div>
              </div>
            </>
          )}

          {activePage === 'Revenue Analytics' && (
            <RevenueAnalyticsPage
              campaigns={campaigns}
              channels={activeChannels}
              anomalies={INITIAL_ANOMALIES}
              onUploadCampaigns={setActiveCampaigns}
              kaggleUrl={kaggleUrl}
              setKaggleUrl={setKaggleUrl}
              googleApiKey={googleApiKey}
              setGoogleApiKey={setGoogleApiKey}
              aiProvider={aiProvider}
              setAiProvider={setAiProvider}
              backendOnline={backendOnline}
              onOpenAgent={() => setAgentOpen(true)}
            />
          )}

          {activePage === 'Journeys' && <JourneysPage campaigns={campaigns} />}

          {activePage === 'Performance' && (
            <PerformancePage
              anomalies={INITIAL_ANOMALIES}
              campaigns={campaigns}
              onOpenAgent={() => setAgentOpen(true)}
            />
          )}

          {(activePage === 'Data Platform' ||
            activePage === 'Settings' ||
            activePage === 'Help') && (
            <DataPlatformPage
              campaigns={campaigns}
              channels={activeChannels}
              anomalies={INITIAL_ANOMALIES}
              onUploadCampaigns={setActiveCampaigns}
              onAddCampaign={addCampaign}
              kaggleUrl={kaggleUrl}
              setKaggleUrl={setKaggleUrl}
              googleApiKey={googleApiKey}
              setGoogleApiKey={setGoogleApiKey}
              aiProvider={aiProvider}
              setAiProvider={setAiProvider}
              backendOnline={backendOnline}
              onOpenAgent={() => setAgentOpen(true)}
            />
          )}
        </main>
      </div>

      {selectedCampaign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setSelectedCampaign(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.22)] p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-[#05211B]"
                  style={{ backgroundColor: selectedCampaign.badgeColor }}
                >
                  {selectedCampaign.badgeLetter}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#E6F4F1]">
                    {selectedCampaign.name}
                  </h3>
                  <div className="text-xs text-[#9BB5AE]">
                    {selectedCampaign.subtitle} · {selectedCampaign.channel} Channel
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-cyan-300">
                ${selectedCampaign.value.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0A1210]">
                <div className="text-[#6E8A82]">Visitors → Contacts</div>
                <div className="text-sm font-semibold text-[#E6F4F1] mt-1 font-mono">
                  {selectedCampaign.conversionRate}% CVR
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0A1210]">
                <div className="text-[#6E8A82]">Attributable Leads</div>
                <div className="text-sm font-semibold text-emerald-300 mt-1 font-mono">
                  {selectedCampaign.leads.toFixed(1)}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedCampaign(null)}
                className="px-4 py-2 rounded-xl bg-[#15221E] text-xs text-[#E6F4F1]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedCampaign(null);
                  setAgentOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-400 text-xs font-semibold text-[#05211B]"
              >
                Analyze with Agent
              </button>
            </div>
          </div>
        </div>
      )}

      <AgentDrawer
        open={agentOpen}
        onClose={() => setAgentOpen(false)}
        campaigns={campaigns}
        channels={activeChannels}
        backendOnline={backendOnline}
        kaggleUrl={kaggleUrl}
        googleApiKey={googleApiKey}
        aiProvider={aiProvider}
        onOpenSettings={() => setActivePage('Data Platform')}
      />
    </div>
  );
}
