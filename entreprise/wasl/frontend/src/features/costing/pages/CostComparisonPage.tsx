import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectRoutes } from '../../projects/utils/projectRoutes';
import {
  ArrowLeft,
  CheckCircle2,
  CircleDollarSign,
  TrendingDown,
} from 'lucide-react';

import PageHeader from '../../../components/common/PageHeader';
import { mockCostComparisons } from '../data/mockCostComparisons';
import type {
  CloudProvider,
  ProviderCost,
} from '../types/costComparison';

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);

const getTotal = (provider: ProviderCost) =>
  provider.compute +
  provider.database +
  provider.storage +
  provider.networking +
  provider.observability +
  provider.security +
  provider.aiServices;

const costCategories = [
  { key: 'compute', label: 'Compute' },
  { key: 'database', label: 'Database' },
  { key: 'storage', label: 'Storage' },
  { key: 'networking', label: 'Networking' },
  { key: 'observability', label: 'Observability' },
  { key: 'security', label: 'Security' },
  { key: 'aiServices', label: 'AI services' },
] as const;

export default function CostComparisonPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const comparisons = useMemo(
    () => mockCostComparisons.filter((item) => item.projectId === projectId),
    [projectId],
  );

  const [selectedScenario, setSelectedScenario] = useState(
    comparisons[0]?.id ?? '',
  );
  const [selectedProvider, setSelectedProvider] =
    useState<CloudProvider | null>(null);

  const comparison = comparisons.find(
    (item) => item.id === selectedScenario,
  );
  const providers = useMemo(() => comparison?.providers ?? [], [comparison]);

  const providerTotals = useMemo(() => {
    return providers
      .map((provider) => ({
        ...provider,
        total: getTotal(provider),
      }))
      .sort((a, b) => a.total - b.total);
  }, [providers]);

  if (comparisons.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <CircleDollarSign className="mx-auto mb-3 text-slate-400" size={32} />
        <h2 className="text-lg font-semibold text-slate-800">
          No cost comparison available
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          There are no provider comparison scenarios for this project yet.
        </p>
        <Link
          to={projectRoutes.costing(projectId ?? '')}
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft size={16} />
          Back to Cost Estimation
        </Link>
      </div>
    );
  }

  const cheapestProvider = providerTotals[0];
  const selected = providerTotals.find(
    (provider) => provider.provider === selectedProvider,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Provider Comparison"
        description="Compare estimated infrastructure and service costs across cloud providers."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={projectRoutes.costing(projectId ?? '')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Cost Estimation
        </Link>

        <div className="flex items-center gap-2">
          <label
            htmlFor="cost-scenario"
            className="text-sm font-medium text-slate-600"
          >
            Scenario
          </label>
          <select
            id="cost-scenario"
            value={selectedScenario}
            onChange={(event) => {
              setSelectedScenario(event.target.value);
              setSelectedProvider(null);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {comparisons.map((item) => (
              <option key={item.id} value={item.id}>
                {item.scenario}
              </option>
            ))}
          </select>
        </div>
      </div>

      {comparison && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-800">
              {comparison.scenario}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {comparison.description}
            </p>
          </section>

          {/* Provider summary */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {providerTotals.map((provider, index) => {
              const isSelected = selectedProvider === provider.provider;
              const isCheapest = index === 0;

              return (
                <button
                  key={provider.provider}
                  type="button"
                  onClick={() =>
                    setSelectedProvider(
                      isSelected ? null : provider.provider,
                    )
                  }
                  className={`rounded-xl border bg-white p-5 text-left transition ${
                    isSelected
                      ? 'border-blue-500 ring-2 ring-blue-100'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-800">
                      {provider.provider}
                    </h3>
                    {isCheapest && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Lowest estimate
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-2xl font-semibold text-slate-900">
                    {formatCurrency(provider.total)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Estimated monthly cost
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                    <span className="text-slate-500">Annual estimate</span>
                    <span className="font-medium text-slate-700">
                      {formatCurrency(provider.total * 12)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-medium text-blue-600">
                    {isSelected ? 'Hide details' : 'View cost details'}
                  </p>
                </button>
              );
            })}
          </section>

          {/* Cost comparison table */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-800">
                Cost comparison by category
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monthly estimated costs in USD.
              </p>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Category</th>
                    {providerTotals.map((provider) => (
                      <th
                        key={provider.provider}
                        className="px-5 py-3 text-right font-medium"
                      >
                        {provider.provider}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {costCategories.map((category) => (
                    <tr key={category.key}>
                      <td className="px-5 py-3 font-medium text-slate-700">
                        {category.label}
                      </td>
                      {providerTotals.map((provider) => (
                        <td
                          key={provider.provider}
                          className="px-5 py-3 text-right text-slate-600"
                        >
                          {formatCurrency(provider[category.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>

                <tfoot className="bg-slate-50">
                  <tr>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      Monthly total
                    </td>
                    {providerTotals.map((provider) => (
                      <td
                        key={provider.provider}
                        className="px-5 py-4 text-right font-semibold text-slate-800"
                      >
                        {formatCurrency(provider.total)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-semibold text-slate-800">
                      Annual total
                    </td>
                    {providerTotals.map((provider) => (
                      <td
                        key={provider.provider}
                        className="px-5 py-3 text-right font-semibold text-slate-800"
                      >
                        {formatCurrency(provider.total * 12)}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Selected provider details */}
          {selected && (
            <section className="rounded-xl border border-blue-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-blue-600" size={20} />
                <h2 className="font-semibold text-slate-800">
                  {selected.provider} — Cost assumptions
                </h2>
              </div>

              <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-slate-600">
                {selected.assumptions.map((assumption) => (
                  <li key={assumption}>{assumption}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Recommendation */}
          {cheapestProvider && (
            <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <TrendingDown
                  className="mt-0.5 shrink-0 text-emerald-700"
                  size={20}
                />
                <div>
                  <h2 className="font-semibold text-emerald-900">
                    Lowest estimated cost: {cheapestProvider.provider}
                  </h2>
                  <p className="mt-1 text-sm text-emerald-800">
                    The illustrative monthly estimate is{' '}
                    {formatCurrency(cheapestProvider.total)}. This is a
                    cost-only comparison, not a complete architecture
                    recommendation. Evaluate availability, security,
                    compliance, performance, operational skills and
                    contractual requirements before selecting a provider.
                  </p>
                </div>
              </div>
            </section>
          )}

          <p className="text-xs text-slate-500">
            All figures are illustrative estimates, not live cloud pricing.
            Taxes, discounts, support plans, regional differences and actual
            consumption are excluded.
          </p>
        </>
      )}
    </div>
  );
}
