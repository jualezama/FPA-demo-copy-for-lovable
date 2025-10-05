import { useState } from "react";
import { useDataService } from "../../services/dataService";

type Metric = { id: number; name: string };
type ListItem = { id: number; code: string; name: string };
type List = { id: number; name: string; list_items: ListItem[] };

export type ModuleData = {
  id: number;
  name: string;
  description: string;
  metrics: Metric[];
  lists: List[];
  timescale: string[];
};

type Combination = {
  metric: Metric;
  listItems: ListItem[];
  values: Record<string, number>; // period string -> value
};

export type SavedDataItem = {
  metricId: number;
  listItemIds: number[];
  period: string;
  value: number;
};

// const TIME_PERIODS = ["2025", "2026", "2027", "2028", "2029", "2030"];

// const initialData: ModuleData = {
//   id: 1,
//   name: "Updated Finance Module",
//   description: "This is the updated finance module",
//   metrics: [
//     { id: 1, name: "Revenue" },
//     { id: 2, name: "Units Sold" },
//   ],
//   lists: [
//     {
//       id: 1,
//       name: "Region",
//       list_items: [
//         { id: 2, code: "EU", name: "Europe" },
//         { id: 3, code: "AS", name: "Asia" },
//         { id: 1, code: "USA", name: "USA" },
//       ],
//     },
//     {
//       id: 2,
//       name: "Product Category",
//       list_items: [
//         { id: 4, code: "ELEC", name: "Electronics" },
//         { id: 5, code: "CLOTH", name: "Clothing" },
//         { id: 6, code: "FNB", name: "Food & Beverage" },
//       ],
//     },
//   ],
// };

// Example of saved backend data (flattened)
// const savedData: SavedDataItem[] = [
//   { metricId: 1, listItemIds: [2, 4], period: "2025", value: 100 },
//   { metricId: 1, listItemIds: [2, 4], period: "2026", value: 120 },
//   { metricId: 1, listItemIds: [2, 5], period: "2025", value: 50 },
//   { metricId: 2, listItemIds: [3, 4], period: "2025", value: 200 },
//   { metricId: 2, listItemIds: [3, 4], period: "2026", value: 210 },
// ];

// Cartesian product
function cartesian<T>(arrays: T[][]): T[][] {
  return arrays.reduce<T[][]>(
    (acc, curr) => acc.flatMap((a) => curr.map((c) => [...a, c])),
    [[]]
  );
}

// Compute row spans
function computeRowSpans(combinations: Combination[], level: number): number[] {
  const spans = Array(combinations.length).fill(1);
  for (let i = 0; i < combinations.length; i++) {
    if (spans[i] === 0) continue;
    let count = 1;
    for (let j = i + 1; j < combinations.length; j++) {
      const a =
        level === -1
          ? combinations[i].metric.name
          : combinations[i].listItems[level].name;
      const b =
        level === -1
          ? combinations[j].metric.name
          : combinations[j].listItems[level].name;
      if (a === b) count++;
      else break;
    }
    spans[i] = count;
    for (let k = i + 1; k < i + count; k++) spans[k] = 0;
  }
  return spans;
}

interface DataProps {
  moduleData: ModuleData;
  savedData: SavedDataItem[];
}

export function EditableGroupedTable({ moduleData, savedData }: DataProps) {
  const dataService = useDataService();
  const [saving, setSaving] = useState(false);

  // Generate all combinations
  const allCombinations: Combination[] = (() => {
    const listItemGroups = moduleData.lists.map((list) => list.list_items);
    const cartesianItems = cartesian(listItemGroups);

    return moduleData.metrics.flatMap((metric) =>
      cartesianItems.map((items) => {
        // Find matching saved items
        const relevantSaved = savedData.filter(
          (s) =>
            s.metricId === metric.id &&
            s.listItemIds.every((id, i) => id === items[i].id)
        );

        // Fill values with saved data or 0
        const values: Record<string, number> = {};
        moduleData.timescale.forEach((period) => {
          const match = relevantSaved.find((s) => s.period === period);
          values[period] = match ? match.value : 0;
        });

        return { metric, listItems: items, values };
      })
    );
  })();

  const [combinations, setCombinations] =
    useState<Combination[]>(allCombinations);
  const [originalCombinations, setOriginalCombinations] = useState<
    Combination[]
  >(JSON.parse(JSON.stringify(allCombinations)));

  const metricRowSpans = computeRowSpans(combinations, -1);
  const listRowSpans: number[][] = moduleData.lists.map((_, level) =>
    computeRowSpans(combinations, level)
  );

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const handleChange = (idx: number, period: string, value: string) => {
    const newValue = Number(value);
    setCombinations((prev) =>
      prev.map((c, i) =>
        i === idx
          ? {
              ...c,
              values: { ...c.values, [period]: isNaN(newValue) ? 0 : newValue },
            }
          : c
      )
    );
  };

  const isModified = (idx: number, period: string) =>
    combinations[idx].values[period] !==
    originalCombinations[idx].values[period];

  const hasChanges = combinations.some((_, idx) =>
    moduleData.timescale.some((p) => isModified(idx, p))
  );

  const handleSave = async () => {
    if (saving) return; // prevent double click
    setSaving(true);
    try {
      const updatedPayload = combinations.flatMap((c, idx) =>
        moduleData.timescale
          .filter((p) => isModified(idx, p))
          .map((p) => ({
            metricId: c.metric.id,
            listItemIds: c.listItems.map((li) => li.id),
            period: p,
            value: c.values[p],
          }))
      );

      if (updatedPayload.length === 0) {
        setToast({ message: "No changes to save.", type: "success" });
        return;
      }

      await dataService.upsertData(moduleData.id, updatedPayload);

      setToast({ message: "Values saved successfully!", type: "success" });
      setOriginalCombinations(JSON.parse(JSON.stringify(combinations)));
    } catch (error) {
      console.error(error);
      setToast({ message: "Failed to save values.", type: "error" });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="p-4 overflow-auto">
      {toast && (
        <div
          className={`mb-2 px-4 py-2 rounded ${
            toast.type === "success"
              ? "bg-green-200 text-green-800"
              : "bg-red-200 text-red-800"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-semibold">{moduleData.name}</h2>
          <p className="text-gray-600">{moduleData.description}</p>
        </div>
        <button
          onClick={handleSave}
          disabled={!hasChanges || saving}
          className={`px-4 py-2 rounded text-white flex items-center gap-2 ${
            hasChanges && !saving
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {saving ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4l3-3-3-3v4a12 12 0 00-12 12h4z"
                />
              </svg>
              Saving...
            </>
          ) : (
            "Save"
          )}
        </button>
      </div>

      <table className="border border-gray-400 border-collapse w-full text-sm table-fixed">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-400 px-2 py-1 w-32">Metric</th>
            {moduleData.lists.map((list) => (
              <th
                key={list.id}
                className="border border-gray-400 px-2 py-1 w-32"
              >
                {list.name}
              </th>
            ))}
            {moduleData.timescale.map((period) => (
              <th
                key={period}
                className="border border-gray-400 px-2 py-1 text-center w-24"
              >
                {period}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {combinations.map((c, idx) => {
            const cells: JSX.Element[] = [];

            if (metricRowSpans[idx] > 0) {
              cells.push(
                <td
                  key="metric"
                  rowSpan={metricRowSpans[idx]}
                  className="border border-gray-300 px-2 py-1 bg-gray-50"
                >
                  {c.metric.name}
                </td>
              );
            }

            c.listItems.forEach((li, level) => {
              if (listRowSpans[level][idx] > 0) {
                cells.push(
                  <td
                    key={`list-${level}`}
                    rowSpan={listRowSpans[level][idx]}
                    className="border border-gray-300 px-2 py-1 bg-gray-50"
                  >
                    {li.name}
                  </td>
                );
              }
            });

            cells.push(
              ...moduleData.timescale.map((period) => (
                <td key={period} className="border border-gray-300 p-0">
                  <input
                    type="text"
                    value={c.values[period]}
                    onChange={(e) => handleChange(idx, period, e.target.value)}
                    className={`w-full h-8 px-1 text-right border-0 focus:outline-none focus:ring-0 overflow-hidden ${
                      isModified(idx, period) ? "bg-yellow-100" : ""
                    }`}
                  />
                </td>
              ))
            );

            return <tr key={idx}>{cells}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}
