import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectRoutes } from '../../projects/utils/projectRoutes';
import {
  DollarSign,
  TrendingUp,
  Wallet,
  CalendarDays,
  CircleAlert,
} from 'lucide-react';

import PageHeader from '../../../components/common/PageHeader';
import { mockCostEstimates } from '../data/mockCostEstimates';
import type { CostCategory } from '../types/cost';

const categoryColors: Record<CostCategory, string> = {
  Compute: 'bg-blue-500',
  Storage: 'bg-violet-500',
  Database: 'bg-cyan-500',
  Networking: 'bg-orange-500',
  'AI / ML': 'bg-purple-500',
  Observability: 'bg-emerald-500',
  Security: 'bg-rose-500',
  Licensing: 'bg-slate-500',
};

const formatCurrency = (value: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value);

export default function CostEstimationPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const estimate = mockCostEstimates.find(
    (item) => item.projectId === projectId,
  );

  const categoryTotals = useMemo(() => {
    if (!estimate) return [];

    const totals = estimate.lineItems.reduce(
      (result, item) => {
        result[item.category] = (result[item.category] ?? 0) + item.monthlyCost;
        return result;
      },
      {} as Partial<Record<CostCategory, number>>,
    );

    return Object.entries(totals)
      .map(([category, amount]) => ({
        category: category as CostCategory,
        amount: amount ?? 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [estimate]);

  if (!estimate) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <CircleAlert className="mx-auto mb-3 text-slate-400" size={32} />
        <h2 className="text-lg font-semibold text-slate-800">
          Cost estimate not found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          No cost estimate is available for this project yet.
        </p>
      </div>
    );
  }

  const monthlyTotal = estimate.lineItems.reduce(
    (total, item) => total + item.monthlyCost,
    0,
  );

  const annualTotal = monthlyTotal * 12;
  const budgetUsage = (monthlyTotal / estimate.monthlyBudget) * 100;
  const remainingBudget = estimate.monthlyBudget - monthlyTotal;
  const maxCategoryCost = Math.max(
    ...categoryTotals.map((item) => item.amount),
    1,
  );

  const summaryCards = [
    {
      label: 'Estimated monthly cost',
      value: formatCurrency(monthlyTotal, estimate.currency),
      detail: 'Based on current assumptions',
      icon: DollarSign,
    },
    {
      label: 'Estimated annual cost',
      value: formatCurrency(annualTotal, estimate.currency),
      detail: 'Monthly estimate × 12',
      icon: CalendarDays,
    },
    {
      label: 'Monthly budget',
      value: formatCurrency(estimate.monthlyBudget, estimate.currency),
      detail: 'Approved project budget',
      icon: Wallet,
    },
    {
      label: 'Budget utilization',
      value: `${budgetUsage.toFixed(1)}%`,
      detail:
        remainingBudget >= 0
          ? `${formatCurrency(remainingBudget, estimate.currency)} remaining`
          : `${formatCurrency(Math.abs(remainingBudget), estimate.currency)} over budget`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cost Estimation"
        description="Review infrastructure, platform and AI service costs for this project."
      />

      <div className="flex justify-end">
        <Link
          to={projectRoutes.costComparison(projectId ?? '')}
          className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Compare cloud providers
        </Link>
      </div>

      {/* Estimate status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Estimate status
          </p>
          <span className="mt-1 inline-flex rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            {estimate.status}
          </span>
        </div>

        <div className="text-sm text-slate-500">
          <p>Owner: {estimate.owner}</p>
          <p>
            Last updated:{' '}
            {new Date(`${estimate.updatedAt}T00:00:00`).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{card.label}</p>
                <Icon size={19} className="text-slate-400" />
              </div>
              <p className="mt-3 text-2xl font-semibold text-slate-800">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Budget utilization */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-slate-800">
              Monthly budget utilization
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Estimated spending compared with the monthly budget.
            </p>
          </div>
          <span
            className={`text-sm font-semibold ${
              budgetUsage > 100 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {budgetUsage.toFixed(1)}%
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${
              budgetUsage > 100 ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(budgetUsage, 100)}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>Estimated: {formatCurrency(monthlyTotal, estimate.currency)}</span>
          <span>Budget: {formatCurrency(estimate.monthlyBudget, estimate.currency)}</span>
        </div>
      </section>

      {/* Cost by category */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-800">
            Monthly cost by category
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Distribution of estimated monthly spending.
          </p>
        </div>

        <div className="space-y-5">
          {categoryTotals.map((item) => (
            <div key={item.category}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${categoryColors[item.category]}`}
                  />
                  <span className="font-medium text-slate-700">
                    {item.category}
                  </span>
                </div>
                <span className="text-slate-600">
                  {formatCurrency(item.amount, estimate.currency)}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${categoryColors[item.category]}`}
                  style={{
                    width: `${(item.amount / maxCategoryCost) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cost line items */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-800">
            Cost breakdown
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Estimated costs by infrastructure and platform service.
          </p>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Provider</th>
                <th className="px-5 py-3 text-right font-medium">
                  Monthly cost
                </th>
                <th className="px-5 py-3 text-right font-medium">
                  Annual cost
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {estimate.lineItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {item.service}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {item.category}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {item.provider}
                  </td>
                  <td className="px-5 py-4 text-right font-medium text-slate-800">
                    {formatCurrency(item.monthlyCost, estimate.currency)}
                  </td>
                  <td className="px-5 py-4 text-right text-slate-600">
                    {formatCurrency(item.monthlyCost * 12, estimate.currency)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot className="bg-slate-50">
              <tr>
                <td
                  colSpan={3}
                  className="px-5 py-4 font-semibold text-slate-800"
                >
                  Total estimated cost
                </td>
                <td className="px-5 py-4 text-right font-semibold text-slate-800">
                  {formatCurrency(monthlyTotal, estimate.currency)}
                </td>
                <td className="px-5 py-4 text-right font-semibold text-slate-800">
                  {formatCurrency(annualTotal, estimate.currency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Assumptions */}
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">
          Estimation assumptions
        </h2>
        <p className="mt-1 text-sm text-amber-800">
          These figures are illustrative planning estimates, not live provider
          quotes. Actual costs depend on region, resource sizing, utilization,
          pricing plans, data transfer and consumption.
        </p>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-amber-800">
          {estimate.lineItems.map((item) => (
            <li key={item.id}>
              <span className="font-medium">{item.service}:</span>{' '}
              {item.assumptions}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
