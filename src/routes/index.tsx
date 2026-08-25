import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { ArrowUpRight, Download, Filter } from "lucide-react";
import {
  PageHeader,
  Panel,
  MetricCard,
  RiskBadge,
  SeverityBadge,
  StatusPill,
  ScoreCell,
  TableShell,
  Th,
  Td,
  Tr,
} from "@/components/idcis/primitives";
import {
  KPIS,
  RISK_DISTRIBUTION,
  RISK_TREND,
  SECTOR_RISK,
  SYSTEM,
  alerts,
  dataSources,
} from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — IDCIS Compliance Intelligence" },
      {
        name: "description",
        content:
          "National compliance dashboard: registered companies, high-risk entities, critical alerts, investigations and data source synchronisation status.",
      },
      { property: "og:title", content: "Dashboard — IDCIS Compliance Intelligence" },
      {
        property: "og:description",
        content: "Unified regulatory visibility across industrial activity, imports, utilities, taxation and permits.",
      },
    ],
  }),
  component: Dashboard,
});

const axis = {
  stroke: "var(--color-border)",
  tick: { fontSize: 11, fill: "var(--color-muted-foreground)" },
  tickLine: false,
};

const tooltipStyle = {
  contentStyle: {
    background: "var(--color-card)",
    border: "1px solid var(--color-border)",
    borderRadius: 4,
    fontSize: 12,
    color: "var(--color-foreground)",
  },
  labelStyle: { color: "var(--color-muted-foreground)", fontSize: 11 },
};

function Dashboard() {
  const priorityAlerts = alerts.filter((a) => a.severity === "Critical" || a.severity === "High");
  const distributionColors: Record<string, string> = {
    LOW: "var(--color-risk-low)",
    MEDIUM: "var(--color-risk-medium)",
    HIGH: "var(--color-risk-high)",
    CRITICAL: "var(--color-risk-critical)",
  };

  return (
    <>
      <PageHeader
        title="Industrial Discovery & Compliance Intelligence"
        subtitle="Unified visibility across industrial activity, imports, utilities, taxation, employment, permits and regulatory compliance."
        meta={
          <>
            <span>Reporting period: 01 Aug 2026 – 25 Aug 2026</span>
            <span>Scope: National</span>
            <span className="tabular">Last synchronisation: {SYSTEM.lastSync}</span>
          </>
        }
        actions={
          <>
            <button className="inline-flex items-center gap-1.5 rounded-sm border border-input bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface">
              <Filter className="size-3.5" strokeWidth={1.75} /> Filters
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-2.5 py-1.5 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary/90">
              <Download className="size-3.5" strokeWidth={1.75} /> Export briefing
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {KPIS.map((k) => (
          <MetricCard key={k.label} label={k.label} value={k.value} delta={k.delta} tone={k.tone} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel
          title="Risk Distribution"
          description="Share of registered entities by computed risk band"
          className="xl:col-span-1"
        >
          <div className="space-y-3">
            {RISK_DISTRIBUTION.map((r) => (
              <div key={r.level}>
                <div className="flex items-baseline justify-between">
                  <span className="flex items-center gap-2 text-[12.5px] font-medium text-foreground">
                    <span className="size-2 rounded-sm" style={{ background: distributionColors[r.level] }} />
                    {r.label}
                  </span>
                  <span className="tabular text-[12.5px] font-semibold text-foreground">{r.percent}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-sm bg-muted">
                  <div
                    className="h-full rounded-sm"
                    style={{ width: `${r.percent}%`, background: distributionColors[r.level] }}
                  />
                </div>
                <p className="tabular mt-1 text-[11px] text-muted-foreground">
                  {r.count.toLocaleString()} entities
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-border pt-3 text-[11.5px] text-muted-foreground">
            Bands derived from RULE-SET 2026.3 · Recomputed nightly at 02:00 EAT
          </div>
        </Panel>

        <Panel
          title="Risk Band Trend — 12 Months"
          description="Percentage of entities per band, national"
          className="xl:col-span-2"
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RISK_TREND} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="2 3" vertical={false} />
                <XAxis dataKey="month" {...axis} />
                <YAxis {...axis} width={40} />
                <Tooltip {...tooltipStyle} />
                <Line isAnimationActive={false} type="monotone" dataKey="low" stroke="var(--color-risk-low)" strokeWidth={1.75} dot={false} name="Low %" />
                <Line isAnimationActive={false} type="monotone" dataKey="medium" stroke="var(--color-risk-medium)" strokeWidth={1.75} dot={false} name="Medium %" />
                <Line isAnimationActive={false} type="monotone" dataKey="high" stroke="var(--color-risk-high)" strokeWidth={1.75} dot={false} name="High %" />
                <Line isAnimationActive={false} type="monotone" dataKey="critical" stroke="var(--color-risk-critical)" strokeWidth={1.75} dot={false} name="Critical %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel
          title="Priority Compliance Alerts"
          description="Critical and high severity alerts requiring officer action"
          actions={
            <Link
              to="/alerts"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
            >
              Open alert management <ArrowUpRight className="size-3.5" />
            </Link>
          }
          bodyClassName="p-0"
          footer={`${priorityAlerts.length} of ${alerts.length} alerts shown · Sorted by risk score, descending`}
        >
          <TableShell>
            <thead>
              <tr>
                <Th>Alert ID</Th>
                <Th>Company</Th>
                <Th>TIN</Th>
                <Th>Risk Score</Th>
                <Th>Alert Type</Th>
                <Th>Evidence</Th>
                <Th>Severity</Th>
                <Th>Assigned Officer</Th>
                <Th>Status</Th>
                <Th>Created</Th>
              </tr>
            </thead>
            <tbody>
              {priorityAlerts.map((a) => (
                <Tr key={a.id}>
                  <Td className="tabular font-medium">{a.id}</Td>
                  <Td>
                    <Link
                      to="/companies/$companyId"
                      params={{ companyId: a.companyId }}
                      className="font-medium text-primary hover:underline"
                    >
                      {a.company}
                    </Link>
                  </Td>
                  <Td className="tabular text-muted-foreground">{a.tin}</Td>
                  <Td>
                    <ScoreCell score={a.riskScore} />
                  </Td>
                  <Td>{a.type}</Td>
                  <Td className="text-muted-foreground">{a.evidence}</Td>
                  <Td>
                    <SeverityBadge severity={a.severity} />
                  </Td>
                  <Td>{a.officer}</Td>
                  <Td>
                    <StatusPill status={a.status} />
                  </Td>
                  <Td className="tabular whitespace-nowrap text-muted-foreground">{a.created}</Td>
                </Tr>
              ))}
            </tbody>
          </TableShell>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Risk Concentration by Sector" className="xl:col-span-2">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SECTOR_RISK} margin={{ top: 4, right: 8, left: -18, bottom: 0 }} barCategoryGap={18}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="2 3" vertical={false} />
                <XAxis dataKey="sector" {...axis} />
                <YAxis {...axis} width={44} />
                <Tooltip {...tooltipStyle} cursor={{ fill: "var(--color-surface)" }} />
                <Bar isAnimationActive={false} dataKey="high" name="High risk" fill="var(--color-risk-high)" barSize={14} />
                <Bar isAnimationActive={false} dataKey="critical" name="Critical" fill="var(--color-risk-critical)" barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Data Source Status"
          description="Ingestion connectivity across 11 government sources"
          bodyClassName="p-0"
          actions={
            <Link to="/data-sources" className="text-[12px] font-medium text-primary hover:underline">
              Administer
            </Link>
          }
        >
          <TableShell>
            <thead>
              <tr>
                <Th>Source</Th>
                <Th>Status</Th>
                <Th className="text-right">Last Sync</Th>
              </tr>
            </thead>
            <tbody>
              {dataSources.slice(0, 8).map((d) => (
                <Tr key={d.id}>
                  <Td className="font-medium">{d.code}</Td>
                  <Td>
                    <StatusPill status={d.status} />
                  </Td>
                  <Td className="tabular whitespace-nowrap text-right text-muted-foreground">{d.lastSync}</Td>
                </Tr>
              ))}
            </tbody>
          </TableShell>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {RISK_DISTRIBUTION.slice(2).map((r) => (
          <Panel key={r.level} title={`${r.label} caseload`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="tabular text-[22px] font-semibold leading-none">{r.count.toLocaleString()}</p>
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">Entities in band</p>
              </div>
              <RiskBadge level={r.level} />
            </div>
          </Panel>
        ))}
        <Panel title="Officer workload">
          <div className="flex items-center justify-between">
            <div>
              <p className="tabular text-[22px] font-semibold leading-none">214</p>
              <p className="mt-1.5 text-[11.5px] text-muted-foreground">Open cases across 6 directorates</p>
            </div>
            <Link to="/investigations" className="text-[12px] font-medium text-primary hover:underline">
              Review
            </Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
