"use client";

import { useMemo } from "react";
import { BarChartIcon, LineChartIcon, PieChartIcon } from "lucide-react";

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
  }>;
}

interface DataVisualizationChartProps {
  title: string;
  chartType: "bar" | "line" | "pie" | "scatter" | "area" | "radar";
  data: ChartData;
  options?: any;
}

export function DataVisualizationChart({
  title,
  chartType,
  data,
  options: _options,
}: DataVisualizationChartProps) {
  const chartIcon = useMemo(() => {
    switch (chartType) {
      case "bar":
        return <BarChartIcon className="size-4" />;
      case "line":
      case "area":
        return <LineChartIcon className="size-4" />;
      case "pie":
        return <PieChartIcon className="size-4" />;
      default:
        return <BarChartIcon className="size-4" />;
    }
  }, [chartType]);

  const maxValue = useMemo(() => {
    if (!data.datasets?.[0]?.data) return 0;
    return Math.max(...data.datasets.flatMap((d) => d.data));
  }, [data]);

  const colors = [
    "hsl(var(--primary))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2 border-b">
        {chartIcon}
        <h3 className="font-semibold">{title}</h3>
        <span className="ml-auto text-xs text-muted-foreground capitalize">
          {chartType} Chart
        </span>
      </div>

      {/* Chart Rendering */}
      {chartType === "bar" && (
        <div className="space-y-4">
          {data.datasets.map((dataset, datasetIdx) => (
            <div key={datasetIdx} className="space-y-2">
              {dataset.label && (
                <div className="text-sm font-medium text-muted-foreground">
                  {dataset.label}
                </div>
              )}
              <div className="space-y-2">
                {data.labels.map((label, idx) => {
                  const value = dataset.data[idx] || 0;
                  const percentage =
                    maxValue > 0 ? (value / maxValue) * 100 : 0;
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-medium">{value}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: colors[datasetIdx % colors.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {chartType === "line" && (
        <div className="space-y-4">
          <div className="relative h-48 border rounded-lg p-4">
            <svg className="w-full h-full">
              {data.datasets.map((dataset, datasetIdx) => {
                const points = dataset.data.map((value, idx) => {
                  const x = (idx / (data.labels.length - 1)) * 100;
                  const y = 100 - (value / maxValue) * 80;
                  return `${x},${y}`;
                });
                return (
                  <polyline
                    key={datasetIdx}
                    points={points.join(" ")}
                    fill="none"
                    stroke={colors[datasetIdx % colors.length]}
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-4 text-sm">
            {data.labels.map((label, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-muted-foreground">{label}:</span>
                {data.datasets.map((dataset, datasetIdx) => (
                  <span key={datasetIdx} className="font-medium">
                    {dataset.data[idx]}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {chartType === "pie" && (
        <div className="flex items-center justify-center gap-8">
          {/* Simple pie representation using circles */}
          <div className="grid grid-cols-2 gap-4 w-full">
            {data.labels.map((label, idx) => {
              const dataset = data.datasets[0];
              const value = dataset?.data[idx] || 0;
              const total = dataset?.data.reduce((a, b) => a + b, 0) || 1;
              const percentage = ((value / total) * 100).toFixed(1);
              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 rounded border"
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colors[idx % colors.length] }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{label}</div>
                    <div className="text-xs text-muted-foreground">
                      {value} ({percentage}%)
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(chartType === "scatter" ||
        chartType === "area" ||
        chartType === "radar") && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          {chartType.charAt(0).toUpperCase() + chartType.slice(1)} chart
          visualization (showing raw data)
          <div className="mt-4 grid grid-cols-2 gap-4">
            {data.labels.map((label, idx) => (
              <div key={idx} className="text-left">
                <div className="font-medium text-foreground">{label}</div>
                {data.datasets.map((dataset, datasetIdx) => (
                  <div key={datasetIdx} className="text-xs">
                    {dataset.label}: {dataset.data[idx]}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
