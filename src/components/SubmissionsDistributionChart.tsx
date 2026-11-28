import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChallengeOption, SubmittedEntry } from '../types/submission';
import { formatFileSize } from '../utils/validation';

interface SubmissionsDistributionChartProps {
  submissions: SubmittedEntry[];
  challenges: ChallengeOption[];
  activeChallengeFilter: string;
  onSelectChallengeFilter: (challengeId: string) => void;
}

interface DistributionDatum {
  id: string;
  name: string;
  count: number;
  percentage: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: DistributionDatum;
  }>;
}

function DistributionTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm text-xs">
      <p className="font-semibold text-slate-900">{item.name}</p>
      <p className="mt-1 font-mono tabular-nums text-slate-600">
        {item.count} {item.count === 1 ? 'submission' : 'submissions'} · {item.percentage}%
      </p>
    </div>
  );
}

export function SubmissionsDistributionChart({
  submissions,
  challenges,
  activeChallengeFilter,
  onSelectChallengeFilter,
}: SubmissionsDistributionChartProps) {
  const { chartData, totalDeckBytes, activeTracksCount, topChallenge } = useMemo(() => {
    const countsById = new Map<string, { title: string; count: number }>();

    for (const challenge of challenges) {
      countsById.set(challenge.id, { title: challenge.title, count: 0 });
    }

    let deckBytesSum = 0;
    for (const entry of submissions) {
      deckBytesSum += entry.deckSizeBytes || 0;
      const existing = countsById.get(entry.challengeId);
      if (existing) {
        existing.count += 1;
      } else {
        countsById.set(entry.challengeId, {
          title: entry.challengeTitle,
          count: 1,
        });
      }
    }

    const total = submissions.length || 1;
    const data: DistributionDatum[] = Array.from(countsById.entries()).map(
      ([id, info]) => ({
        id,
        name: info.title,
        count: info.count,
        percentage: Math.round((info.count / total) * 100),
      })
    );

    const represented = data.filter((d) => d.count > 0);
    const leader = [...data].sort((a, b) => b.count - a.count)[0] ?? null;

    return {
      chartData: data,
      totalDeckBytes: deckBytesSum,
      activeTracksCount: represented.length,
      topChallenge: leader && leader.count > 0 ? leader : null,
    };
  }, [submissions, challenges]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Challenge Submission Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution of recorded prototype entries across challenge tracks. Select a bar or row to filter the ledger.
          </p>
        </div>

        {activeChallengeFilter !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectChallengeFilter('all')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            Show all tracks
          </button>
        )}
      </div>

      {/* Real aggregate summary metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-5 border-b border-slate-100">
        <div>
          <p className="text-xs text-slate-500">Total Submissions</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {submissions.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Tracks Represented</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {activeTracksCount} / {chartData.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Most Active Track</p>
          <p className="mt-1 text-sm font-semibold text-slate-900 truncate pt-1.5">
            {topChallenge ? topChallenge.name : '—'}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Combined Deck Volume</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {formatFileSize(totalDeckBytes)}
          </p>
        </div>
      </div>

      {/* Chart + tabular breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 h-52 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e2e8f0"
              />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={168}
                tick={{ fontSize: 12, fill: '#0f172a', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f1f5f9' }}
                content={<DistributionTooltip />}
              />
              <Bar
                dataKey="count"
                radius={[0, 6, 6, 0]}
                barSize={24}
                onClick={(datum) => {
                  const targetId = (datum as unknown as DistributionDatum)?.id;
                  if (!targetId) return;
                  onSelectChallengeFilter(
                    activeChallengeFilter === targetId ? 'all' : targetId
                  );
                }}
                className="cursor-pointer"
              >
                {chartData.map((entry) => {
                  const isHighlighted =
                    activeChallengeFilter === 'all' ||
                    activeChallengeFilter === entry.id;
                  return (
                    <Cell
                      key={entry.id}
                      fill={isHighlighted ? '#1d4ed8' : '#cbd5e1'}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-5">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2 pr-3">Challenge</th>
                <th className="py-2 px-3 text-right">Entries</th>
                <th className="py-2 pl-3 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {chartData.map((row) => {
                const isSelected = activeChallengeFilter === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() =>
                      onSelectChallengeFilter(isSelected ? 'all' : row.id)
                    }
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-medium text-slate-900">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {row.count}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-500">
                      {row.percentage}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
