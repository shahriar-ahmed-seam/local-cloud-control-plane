import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './views.css';
import { Card, CardHeader, Badge, Stat, ProgressBar } from '../ui/UI';
import { fmtUSD } from '../../lib/format';

const COLORS = ['var(--accent)', 'var(--accent-2)', 'var(--success)', 'var(--warning)', 'var(--info)', 'var(--danger)'];

export default function CostView({ snapshot }) {
  const { cost } = snapshot;
  const annual = cost.total * 12;
  const max = Math.max(...cost.items.map((i) => i.monthly));

  const pieData = cost.items.map((i) => ({ name: i.service, value: +i.monthly.toFixed(2) }));

  return (
    <div className="float-up">
      <Card className="view-section cost-hero" glow>
        <div className="cost-hero-grid">
          <div>
            <span className="cost-hero-label">Estimated equivalent AWS bill</span>
            <div className="cost-hero-value">{fmtUSD(cost.total)}<span>/mo</span></div>
            <div className="cost-hero-annual">≈ {fmtUSD(annual)} per year</div>
          </div>
          <div className="cost-hero-vs">vs</div>
          <div>
            <span className="cost-hero-label">Running on LCCP locally</span>
            <div className="cost-hero-value cost-zero">{fmtUSD(0)}<span>/mo</span></div>
            <Badge variant="success" dot>100% cost avoidance</Badge>
          </div>
        </div>
      </Card>

      <div className="view-grid cols-3 view-section">
        <Stat label="Monthly Savings" value={fmtUSD(cost.savings)} icon="$" accent="var(--success)" />
        <Stat label="Annual Savings" value={fmtUSD(annual)} icon="∑" accent="var(--success)" />
        <Stat label="Carbon Avoided*" value={`${(cost.total * 0.18).toFixed(1)}`} unit="kg CO₂/mo" icon="🌱" />
      </div>

      <div className="view-grid cols-2">
        <Card>
          <CardHeader title="Cost Breakdown" subtitle="Simulated AWS service spend" icon="$" />
          <div className="cost-breakdown">
            {cost.items.map((item, i) => (
              <div key={item.service} className="cost-row">
                <div className="cost-row-head">
                  <span className="cost-dot" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="cost-service">{item.service}</span>
                  <span className="cost-amount">{fmtUSD(item.monthly)}</span>
                </div>
                <ProgressBar value={item.monthly} max={max} />
                <span className="cost-mapped mono">↦ {item.mapped}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Spend Distribution" subtitle="Where the cloud bill would go" icon="◔" />
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={104} paddingAngle={3} stroke="none">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--surface-solid)', border: '1px solid var(--border-strong)', borderRadius: 10, fontSize: 12 }}
                formatter={(v) => fmtUSD(v)} />
            </PieChart>
          </ResponsiveContainer>
          <p className="cost-note">* Cost & carbon figures are illustrative estimates based on on-demand
            us-east-1 pricing, scaled to current simulated resource usage. LCCP runs entirely on local
            Kubernetes — no cloud account or spend required.</p>
        </Card>
      </div>
    </div>
  );
}
