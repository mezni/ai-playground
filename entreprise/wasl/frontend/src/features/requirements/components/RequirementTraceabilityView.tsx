import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, ShieldCheck, Workflow } from 'lucide-react';

import type { Requirement } from '../types/requirement';
import { mockTraceability } from '../data/mockTraceability';
import type { TraceabilityCoverage } from '../types/traceability';

interface RequirementTraceabilityViewProps {
  requirements: Requirement[];
}

function getCoverage(
  architectureCount: number,
  securityCount: number,
  decisionCount: number,
): TraceabilityCoverage {
  if (
    architectureCount === 0 &&
    securityCount === 0 &&
    decisionCount === 0
  ) {
    return 'Not linked';
  }

  if (
    architectureCount > 0 &&
    securityCount > 0 &&
    decisionCount > 0
  ) {
    return 'Complete';
  }

  return 'Partial';
}

const coverageStyles: Record<TraceabilityCoverage, string> = {
  Complete: 'bg-green-100 text-green-700',
  Partial: 'bg-amber-100 text-amber-700',
  'Not linked': 'bg-gray-100 text-gray-600',
};

export default function RequirementTraceabilityView({
  requirements,
}: RequirementTraceabilityViewProps) {
  const rows = useMemo(() => {
    return requirements.map((requirement) => {
      const links = mockTraceability.find(
        (item) => item.requirementId === requirement.id,
      );

      const architectureComponents =
        links?.architectureComponents ?? [];
      const securityControls = links?.securityControls ?? [];
      const architectureDecisions =
        links?.architectureDecisions ?? [];

      return {
        requirement,
        architectureComponents,
        securityControls,
        architectureDecisions,
        coverage: getCoverage(
          architectureComponents.length,
          securityControls.length,
          architectureDecisions.length,
        ),
      };
    });
  }, [requirements]);

  const linkedCount = rows.filter(
    (row) => row.coverage !== 'Not linked',
  ).length;

  const completeCount = rows.filter(
    (row) => row.coverage === 'Complete',
  ).length;

  const notLinkedCount = rows.filter(
    (row) => row.coverage === 'Not linked',
  ).length;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <strong>Illustrative data:</strong> The links below are sample
        relationships for UI development. They will be replaced with
        actual architecture, security, and decision records as those
        features are implemented.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Requirements with links</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">
            {linkedCount}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Complete coverage</p>
          <p className="mt-1 text-2xl font-semibold text-green-700">
            {completeCount}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Not linked</p>
          <p className="mt-1 text-2xl font-semibold text-gray-700">
            {notLinkedCount}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Requirement</th>
                <th className="px-4 py-3 font-semibold">
                  <span className="flex items-center gap-2">
                    <GitBranch size={15} />
                    Architecture components
                  </span>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={15} />
                    Security controls
                  </span>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <span className="flex items-center gap-2">
                    <Workflow size={15} />
                    Architecture decisions
                  </span>
                </th>
                <th className="px-4 py-3 font-semibold">Coverage</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {rows.map((row) => (
                <tr
                  key={row.requirement.id}
                  className="align-top hover:bg-gray-50"
                >
                  <td className="px-4 py-4">
                    <Link
                      to="#"
                      className="font-medium text-blue-700 hover:underline"
                      onClick={(event) => event.preventDefault()}
                    >
                      {row.requirement.id}
                    </Link>
                    <p className="mt-1 max-w-xs text-gray-700">
                      {row.requirement.title}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    {row.architectureComponents.length > 0 ? (
                      <div className="space-y-1">
                        {row.architectureComponents.map((item) => (
                          <p key={item} className="text-gray-700">
                            {item}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">Not linked</span>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    {row.securityControls.length > 0 ? (
                      <div className="space-y-1">
                        {row.securityControls.map((item) => (
                          <p key={item} className="text-gray-700">
                            {item}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">Not linked</span>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    {row.architectureDecisions.length > 0 ? (
                      <div className="space-y-1">
                        {row.architectureDecisions.map((item) => (
                          <p key={item} className="text-gray-700">
                            {item}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">Not linked</span>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${coverageStyles[row.coverage]}`}
                    >
                      {row.coverage}
                    </span>
                  </td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No requirements available for traceability.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
