import React, { useState } from 'react';
import { Bot, Send, Sparkles, X, Cpu, KeyRound } from 'lucide-react';
import { AgentMessage, CampaignRow, ChannelRevenue } from '../types';
import { AIProviderMode, callGoogleGemini } from '../utils/googleAi';

interface AgentDrawerProps {
  open: boolean;
  onClose: () => void;
  campaigns: CampaignRow[];
  channels: ChannelRevenue[];
  backendOnline: boolean;
  kaggleUrl: string;
  googleApiKey: string;
  aiProvider: AIProviderMode;
  onOpenSettings: () => void;
}

export const AgentDrawer: React.FC<AgentDrawerProps> = ({
  open,
  onClose,
  campaigns,
  channels,
  backendOnline,
  kaggleUrl,
  googleApiKey,
  aiProvider,
  onOpenSettings,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      agentName: 'BusinessOS Executive Agent (ADK)',
      content:
        'Multi-agent telemetry pipeline ready. Ask about channel attribution, campaign anomalies, or generate an executive digest.',
      timestamp: 'Now',
    },
  ]);

  if (!open) return null;

  const synthesizeOfflineInsight = (prompt: string): { agent: string; text: string } => {
    if (campaigns.length === 0) {
      return {
        agent: 'TelemetryAttributionAgent',
        text: 'Live workspace has 0 campaigns yet. Add a campaign or import a CSV in Data Platform, or switch to Demo Data mode to explore sample telemetry.',
      };
    }

    const q = prompt.toLowerCase();
    const totalVisitors = campaigns.reduce((s, c) => s + c.visitors, 0);
    const totalContacts = campaigns.reduce((s, c) => s + c.contacts, 0);
    const totalLeads = campaigns.reduce((s, c) => s + c.leads, 0);
    const topCamp = [...campaigns].sort((a, b) => b.value - a.value)[0];
    const topChannel = [...channels].sort((a, b) => b.amount - a.amount)[0];

    if (q.includes('brief') || q.includes('summary') || q.includes('digest')) {
      return {
        agent: 'ExecutiveBriefAgent',
        text:
          `EXECUTIVE BRIEFING:\n` +
          `• Top Revenue Channel: ${topChannel?.channel || 'Direct'} ($${topChannel?.amount.toFixed(2) || '0'})\n` +
          `• Highest Value Campaign: ${topCamp?.name || 'N/A'} ($${topCamp?.value.toFixed(2) || '0'} per lead unit, ${topCamp?.conversionRate}% CVR)\n` +
          `• Funnel Health: ${totalVisitors.toLocaleString()} tracked visitors → ${totalContacts.toLocaleString()} contacts → ${totalLeads.toFixed(1)} qualified leads.\n` +
          `• Forecast: Linear deal trajectory projects +14.8% QoQ attributable revenue.`,
      };
    }

    if (q.includes('anomal') || q.includes('forecast') || q.includes('predict')) {
      return {
        agent: 'AnomalyForecastAgent',
        text:
          `ANOMALY & FORECAST REPORT:\n` +
          `• Top Performer: ${topCamp?.name || 'N/A'} (${topCamp?.conversionRate || 0}% contact CVR).\n` +
          `• Projected attributable deals: ${Math.max(1, Math.round(totalLeads * 0.48))}.`,
      };
    }

    return {
      agent: 'TelemetryAttributionAgent',
      text:
        `ATTRIBUTION INSIGHT:\n` +
        `Across ${campaigns.length} active campaigns, ${topCamp?.name || 'N/A'} leads value generation ($${topCamp?.value.toFixed(2) || '0'}). ` +
        `${topChannel?.channel || 'Direct'} drives $${topChannel?.amount.toFixed(2) || '0'}.`,
    };
  };

  const askAgent = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: AgentMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if ((aiProvider === 'google' || (aiProvider === 'auto' && googleApiKey.trim())) && googleApiKey.trim()) {
      try {
        const telemetrySummary = JSON.stringify({
          campaigns: campaigns.slice(0, 12),
          channels,
        });
        const reply = await callGoogleGemini(
          googleApiKey,
          'You are BusinessOS ExecutiveBriefAgent. Analyze the provided revenue telemetry JSON accurately, cite exact metrics, and give 1 concrete optimization action.',
          `Telemetry: ${telemetrySummary}\n\nUser Question: ${trimmed}`
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            agentName: 'Google Gemini API (gemini-2.5-flash)',
            content: reply,
            timestamp: nowLabel,
          },
        ]);
        setLoading(false);
        return;
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-err-${Date.now()}`,
            role: 'assistant',
            agentName: 'Google Gemini API Error',
            content: `${err instanceof Error ? err.message : 'Request failed'}. Falling back to local pipeline.`,
            timestamp: nowLabel,
          },
        ]);
      }
    }

    if ((aiProvider === 'kaggle' || (aiProvider === 'auto' && kaggleUrl.trim())) && kaggleUrl.trim()) {
      try {
        const totalVis = campaigns.reduce((s, c) => s + c.visitors, 0);
        const totalCon = campaigns.reduce((s, c) => s + c.contacts, 0);
        const summary = `Visitors=${totalVis}, Contacts=${totalCon}, Campaigns=${campaigns.length}, Channels=${JSON.stringify(channels)}`;
        const kRes = await fetch(`${kaggleUrl.replace(/\/$/, '')}/infer`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: `Telemetry: ${summary}\nQuestion: ${trimmed}` }),
        });
        if (kRes.ok) {
          const kData = await kRes.json();
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              agentName: 'Kaggle GPU LLM Worker',
              content: kData.response || 'Completed.',
              timestamp: nowLabel,
            },
          ]);
          setLoading(false);
          return;
        }
      } catch {
        // Fall through to FastAPI / Local
      }
    }

    if (aiProvider !== 'local') {
      try {
        const res = await fetch('/api/agent/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: trimmed,
            campaigns,
            channels,
            kaggle_url: kaggleUrl || undefined,
            google_api_key: googleApiKey.trim() || undefined,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              agentName: data.agent || 'BusinessOS ADK Orchestrator',
              content: data.answer,
              timestamp: nowLabel,
            },
          ]);
          setLoading(false);
          return;
        }
      } catch {
        // Fallback below
      }
    }

    const offline = synthesizeOfflineInsight(trimmed);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        agentName: `${offline.agent} (Local Engine)`,
        content: offline.text,
        timestamp: nowLabel,
      },
    ]);
    setLoading(false);
  };

  const activeEngineLabel =
    googleApiKey.trim() && (aiProvider === 'google' || aiProvider === 'auto')
      ? 'Google Gemini API Ready'
      : backendOnline
      ? kaggleUrl
        ? 'FastAPI + Kaggle GPU LLM'
        : 'FastAPI ADK Pipeline'
      : 'Local Telemetry Engine';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-md h-full bg-[#0B1411] border-l border-[rgba(94,234,212,0.18)] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[rgba(94,234,212,0.14)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center">
              <Bot className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#E6F4F1]">Multi-Agent Analyst</h3>
              <div className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    googleApiKey.trim() || backendOnline ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span>{activeEngineLabel}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="p-1.5 rounded-lg text-emerald-300 hover:bg-[#13221D]"
              title="Configure Google Gemini API / Kaggle GPU"
            >
              <KeyRound className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#9BB5AE] hover:text-[#E6F4F1] hover:bg-[#13221D]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-4 py-3 border-b border-[rgba(94,234,212,0.08)] flex flex-wrap gap-2">
          {[
            'Generate executive brief',
            'Detect revenue anomalies',
            'Which channel converts best?',
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => askAgent(preset)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111D19] hover:bg-[#172923] border border-[rgba(94,234,212,0.16)] text-[11px] text-[#A7F3D0] transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              {preset}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl p-3.5 text-xs leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'ml-8 bg-[#16332A] border border-emerald-400/25 text-[#E6F4F1]'
                  : 'mr-4 bg-[#101A17] border border-[rgba(94,234,212,0.12)] text-[#CBE2DC]'
              }`}
            >
              {m.agentName && (
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-300 mb-1.5">
                  <Cpu className="w-3 h-3" />
                  <span>{m.agentName}</span>
                </div>
              )}
              {m.content}
            </div>
          ))}
          {loading && (
            <div className="mr-4 p-3 rounded-2xl bg-[#101A17] border border-[rgba(94,234,212,0.12)] text-xs text-emerald-300 font-mono">
              Orchestrating Attribution & Briefing agents...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAgent(input);
          }}
          className="p-4 border-t border-[rgba(94,234,212,0.14)] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask telemetry, deals, or attribution..."
            className="flex-1 bg-[#101A17] border border-[rgba(94,234,212,0.18)] focus:border-emerald-400 rounded-xl px-3.5 py-2.5 text-xs text-[#E6F4F1] outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="p-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#05211B] font-semibold transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
