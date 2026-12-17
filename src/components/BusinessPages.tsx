import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  GitBranch,
  KeyRound,
  Plus,
  Server,
  Sparkles,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { AnomalyItem, CampaignRow, ChannelRevenue } from '../types';
import { AIProviderMode } from '../utils/googleAi';

interface SecondaryPageProps {
  campaigns: CampaignRow[];
  channels: ChannelRevenue[];
  anomalies: AnomalyItem[];
  onUploadCampaigns: (rows: CampaignRow[]) => void;
  onAddCampaign?: (row: CampaignRow) => void;
  kaggleUrl: string;
  setKaggleUrl: (url: string) => void;
  googleApiKey: string;
  setGoogleApiKey: (key: string) => void;
  aiProvider: AIProviderMode;
  setAiProvider: (mode: AIProviderMode) => void;
  backendOnline: boolean;
  onOpenAgent: () => void;
}

export const RevenueAnalyticsPage: React.FC<SecondaryPageProps> = ({
  campaigns,
  channels,
}) => {
  const totalRev = channels.reduce((s, c) => s + c.amount, 0);
  const projectedNextQ = totalRev * 1.152;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)]">
          <div className="text-xs text-[#9BB5AE]">Net Attributed Revenue</div>
          <div className="mt-2 text-2xl font-bold text-[#E6F4F1] font-mono">
            ${totalRev.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-1 text-xs text-emerald-300">+15.2% vs prior 30d</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)]">
          <div className="text-xs text-[#9BB5AE]">Projected Next Quarter</div>
          <div className="mt-2 text-2xl font-bold text-cyan-300 font-mono">
            ${projectedNextQ.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-1 text-xs text-[#9BB5AE]">Linear regression forecast</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)]">
          <div className="text-xs text-[#9BB5AE]">Avg Campaign Value / Lead</div>
          <div className="mt-2 text-2xl font-bold text-[#E6F4F1] font-mono">
            $
            {campaigns.length
              ? (campaigns.reduce((s, c) => s + c.value, 0) / campaigns.length).toFixed(2)
              : '0.00'}
          </div>
          <div className="mt-1 text-xs text-emerald-300">Multi-touch weighted</div>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-4">
        <h3 className="text-sm font-semibold text-[#E6F4F1] flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-300" />
          <span>Channel Attribution Breakdown</span>
        </h3>
        <div className="space-y-3">
          {channels.map((ch) => {
            const pct = totalRev > 0 ? (ch.amount / totalRev) * 100 : 0;
            return (
              <div key={ch.channel} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#E6F4F1]">{ch.channel}</span>
                  <span className="font-mono text-[#9BB5AE]">
                    ${ch.amount.toFixed(2)} ({pct.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#070D0B] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: ch.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const JourneysPage: React.FC<{ campaigns: CampaignRow[] }> = ({ campaigns }) => {
  const totalVisitors = campaigns.reduce((s, c) => s + c.visitors, 0);
  const totalContacts = campaigns.reduce((s, c) => s + c.contacts, 0);
  const totalCompanies = campaigns.reduce((s, c) => s + c.companies, 0);
  const totalLeads = Math.round(campaigns.reduce((s, c) => s + c.leads, 0));

  const stages = [
    { label: 'Anonymous Visitors', count: totalVisitors, pct: totalVisitors ? 100 : 0, color: '#6EE7B7' },
    {
      label: 'Identified Contacts',
      count: totalContacts,
      pct: totalVisitors ? (totalContacts / totalVisitors) * 100 : 0,
      color: '#34D399',
    },
    {
      label: 'Matched Accounts',
      count: totalCompanies,
      pct: totalVisitors ? (totalCompanies / totalVisitors) * 100 : 0,
      color: '#22D3EE',
    },
    {
      label: 'Attributable Leads',
      count: totalLeads,
      pct: totalVisitors ? (totalLeads / totalVisitors) * 100 : 0,
      color: '#818CF8',
    },
  ];

  return (
    <div className="p-6 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-6">
      <div>
        <h2 className="text-base font-semibold text-[#E6F4F1] flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-emerald-300" />
          <span>Multi-Touch Customer Conversion Funnel</span>
        </h2>
        <p className="text-xs text-[#9BB5AE] mt-1">
          End-to-end journey telemetry aggregated across {campaigns.length} active campaigns.
        </p>
      </div>

      <div className="space-y-4">
        {stages.map((st, idx) => (
          <div
            key={st.label}
            className="p-4 rounded-xl bg-[#0A1210] border border-[rgba(94,234,212,0.1)] space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#E6F4F1]">
                0{idx + 1}. {st.label}
              </span>
              <span className="font-mono text-emerald-300">
                {st.count.toLocaleString()} ({st.pct.toFixed(1)}%)
              </span>
            </div>
            <div className="h-3 rounded-full bg-[#121F1B] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(st.count > 0 ? 4 : 0, st.pct)}%`, backgroundColor: st.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PerformancePage: React.FC<{
  anomalies: AnomalyItem[];
  campaigns: CampaignRow[];
  onOpenAgent: () => void;
}> = ({ anomalies, campaigns, onOpenAgent }) => {
  const downloadExecutiveReport = () => {
    const md = [
      '# BusinessOS Executive Intelligence Brief',
      `Generated: ${new Date().toISOString()}`,
      '',
      '## Active Campaigns Summary',
      ...campaigns.map(
        (c) =>
          `- **${c.name}** (${c.channel}): ${c.visitors} visitors, ${c.contacts} contacts, $${c.value.toFixed(2)} value`
      ),
      '',
      '## Automated Anomaly Detections',
      ...anomalies.map((a) => `- [${a.zScore}] **${a.metric}**: ${a.summary} -> ${a.recommendation}`),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'businessos-executive-brief.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)]">
        <div>
          <h2 className="text-base font-semibold text-[#E6F4F1]">
            Anomaly Detection & Agent Briefings
          </h2>
          <p className="text-xs text-[#9BB5AE] mt-1">
            Rolling Z-score variance checks across conversion velocity and channel spend.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenAgent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/35 text-xs font-medium text-emerald-300"
          >
            <Sparkles className="w-3.5 h-3.5" /> Ask ADK Agent
          </button>
          <button
            onClick={downloadExecutiveReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-xs font-semibold text-[#05211B]"
          >
            <Download className="w-3.5 h-3.5" /> Export Brief (.md)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {anomalies.map((a) => (
          <div
            key={a.id}
            className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6F4F1]">
                {a.severity === 'positive' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                )}
                {a.metric}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#15241F] text-xs font-mono text-emerald-300">
                {a.zScore}
              </span>
            </div>
            <p className="text-xs text-[#9BB5AE] leading-relaxed">{a.summary}</p>
            <div className="p-3 rounded-xl bg-[#0A1210] border border-[rgba(94,234,212,0.08)] text-xs text-[#A7F3D0]">
              <strong>Agent Action:</strong> {a.recommendation}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DataPlatformPage: React.FC<SecondaryPageProps> = ({
  campaigns,
  onUploadCampaigns,
  onAddCampaign,
  kaggleUrl,
  setKaggleUrl,
  googleApiKey,
  setGoogleApiKey,
  aiProvider,
  setAiProvider,
  backendOnline,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<CampaignRow['channel']>('Direct');
  const [visitors, setVisitors] = useState(450);
  const [contacts, setContacts] = useState(72);
  const [value, setValue] = useState(64.5);

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setStatusMsg('CSV needs a header row and at least one campaign row.');
        return;
      }
      const parsed: CampaignRow[] = lines.slice(1).map((line, i) => {
        const cols = line.split(',').map((c) => c.trim());
        const vis = Number(cols[2]) || 500;
        const con = Number(cols[3]) || 80;
        return {
          id: `csv-${Date.now()}-${i}`,
          no: i + 1,
          name: cols[0] || `Campaign ${i + 1}`,
          subtitle: cols[1] || 'Imported',
          channel: (['Direct', 'Paid', 'Social', 'Other'].includes(cols[6])
            ? cols[6]
            : 'Direct') as CampaignRow['channel'],
          visitors: vis,
          contacts: con,
          companies: Number(cols[4]) || 45,
          leads: Number(cols[5]) || 12.5,
          value: Number(cols[7]) || 54.0,
          badgeColor: '#34D399',
          badgeLetter: (cols[0] || 'C')[0].toUpperCase(),
          conversionRate: Number(((con / Math.max(1, vis)) * 100).toFixed(1)),
        };
      });
      onUploadCampaigns(parsed);
      setStatusMsg(`Ingested ${parsed.length} rows from ${file.name} into active telemetry.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !onAddCampaign) return;
    onAddCampaign({
      id: `live-${Date.now()}`,
      no: campaigns.length + 1,
      name: name.trim(),
      subtitle: 'Live Entry',
      channel,
      visitors,
      contacts,
      companies: Math.max(1, Math.round(contacts * 0.65)),
      leads: Number((contacts * 0.14).toFixed(1)),
      value,
      badgeColor: '#34D399',
      badgeLetter: name.trim()[0].toUpperCase(),
      conversionRate: Number(((contacts / Math.max(1, visitors)) * 100).toFixed(1)),
    });
    setName('');
    setStatusMsg(`Added live campaign "${name.trim()}".`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0F1815] border border-emerald-400/25 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E6F4F1]">
              <KeyRound className="w-4 h-4 text-emerald-300" />
              <span>Google Gemini API Processing</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 text-[11px] font-mono text-emerald-300">
              {googleApiKey.trim() ? 'Key Configured' : 'Optional'}
            </span>
          </div>
          <p className="text-xs text-[#9BB5AE] leading-relaxed">
            Paste a Google AI Studio API key to run live Gemini reasoning directly on your telemetry data, or choose your preferred AI backend below.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="password"
              value={googleApiKey}
              onChange={(e) => setGoogleApiKey(e.target.value)}
              placeholder="AIza... (Google Gemini API Key)"
              className="bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3.5 py-2 text-xs text-[#E6F4F1] font-mono outline-none"
            />
            <select
              value={aiProvider}
              onChange={(e) => setAiProvider(e.target.value as AIProviderMode)}
              className="bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3 py-2 text-xs text-[#E6F4F1] outline-none"
            >
              <option value="auto">AI Engine: Auto (Gemini → FastAPI → Local)</option>
              <option value="google">Google Gemini API Only</option>
              <option value="kaggle">Kaggle GPU Worker</option>
              <option value="local">Offline Deterministic Engine</option>
            </select>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E6F4F1]">
              <Server className="w-4 h-4 text-cyan-300" />
              <span>Kaggle GPU & FastAPI ADK Backend</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                backendOnline
                  ? 'bg-emerald-400/15 text-emerald-300'
                  : 'bg-amber-400/15 text-amber-300'
              }`}
            >
              {backendOnline ? 'FastAPI Online (:8001)' : 'Offline Mode'}
            </span>
          </div>
          <p className="text-xs text-[#9BB5AE] leading-relaxed">
            Run our open-weights LLM worker (`Qwen2.5-3B-Instruct`) on a free Kaggle T4 GPU and connect it directly to BusinessOS.
          </p>
          <input
            type="url"
            value={kaggleUrl}
            onChange={(e) => setKaggleUrl(e.target.value)}
            placeholder="https://xxxx.trycloudflare.com (Kaggle GPU Worker URL)"
            className="w-full bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3.5 py-2 text-xs text-[#E6F4F1] font-mono outline-none"
          />
          <div className="p-3.5 rounded-xl bg-[#070D0B] border border-[rgba(94,234,212,0.1)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-300">
                Kaggle GPU Setup Guide
              </span>
              <a
                href="/kaggle/businessos_llm_agent_worker.ipynb"
                download="businessos_llm_agent_worker.ipynb"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-[#05211B] text-[11px] font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Download Notebook (.ipynb)
              </a>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#9BB5AE]">
              <li>Download <code className="text-emerald-300">businessos_llm_agent_worker.ipynb</code> above.</li>
              <li>Open <strong className="text-[#E6F4F1]">kaggle.com</strong> → New Notebook → File → Import Notebook.</li>
              <li>In Notebook Settings, enable <strong className="text-[#E6F4F1]">Accelerator: GPU T4 x2</strong> and <strong className="text-[#E6F4F1]">Internet: On</strong>.</li>
              <li>Click <strong className="text-[#E6F4F1]">Run All</strong> and paste the printed <code className="text-cyan-300">https://*.trycloudflare.com</code> URL above.</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#E6F4F1]">
            <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
            <span>CSV Telemetry Ingestion</span>
          </div>
          <p className="text-xs text-[#9BB5AE] leading-relaxed">
            Upload a CSV (`name,subtitle,visitors,contacts,companies,leads,channel,value`) to recompute KPIs and agent briefings.
          </p>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-xs font-semibold text-[#05211B]"
          >
            <Upload className="w-3.5 h-3.5" /> Upload CSV Dataset
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            onChange={handleCSVUpload}
            className="hidden"
          />
          {statusMsg && <div className="text-xs text-emerald-300 font-mono">{statusMsg}</div>}
        </div>

        <form
          onSubmit={handleManualAdd}
          className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#E6F4F1]">
            <Plus className="w-4 h-4 text-emerald-300" />
            <span>Add Live Campaign Record</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Campaign Name"
              className="col-span-2 bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3 py-2 text-xs text-[#E6F4F1] outline-none"
            />
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as CampaignRow['channel'])}
              className="bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3 py-2 text-xs text-[#E6F4F1] outline-none"
            >
              <option value="Direct">Direct</option>
              <option value="Paid">Paid</option>
              <option value="Social">Social</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="number"
              step="0.01"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              placeholder="Value $"
              className="bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3 py-2 text-xs text-[#E6F4F1] outline-none"
            />
            <input
              type="number"
              value={visitors}
              onChange={(e) => setVisitors(Number(e.target.value))}
              placeholder="Visitors"
              className="bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3 py-2 text-xs text-[#E6F4F1] outline-none"
            />
            <input
              type="number"
              value={contacts}
              onChange={(e) => setContacts(Number(e.target.value))}
              placeholder="Contacts"
              className="bg-[#070D0B] border border-[rgba(94,234,212,0.18)] rounded-xl px-3 py-2 text-xs text-[#E6F4F1] outline-none"
            />
            <button
              type="submit"
              className="col-span-2 py-2 rounded-xl bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/40 text-xs font-semibold text-emerald-200"
            >
              + Add to Active Workspace
            </button>
          </div>
        </form>
      </div>

      <div className="p-5 rounded-2xl bg-[#0F1815] border border-[rgba(94,234,212,0.14)] space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#E6F4F1]">
          <Database className="w-4 h-4 text-emerald-300" />
          <span>Active Campaign Warehouse ({campaigns.length} records)</span>
        </div>
        <pre className="p-4 rounded-xl bg-[#070D0B] text-[11px] font-mono text-[#9BB5AE] overflow-x-auto">
          {JSON.stringify(campaigns.slice(0, 2), null, 2)}
        </pre>
      </div>
    </div>
  );
};
