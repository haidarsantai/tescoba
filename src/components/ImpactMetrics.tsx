"use client";

import { useEffect, useState } from "react";

const metrics = [
  { value: 53.14, suffix: "M", label: "Tonnes of annual rice production context" },
  { value: 27, suffix: "", label: "West Java city and regency areas" },
  { value: 100, suffix: "%", label: "Transparent listing status" },
  { value: 5, suffix: "", label: "Steps from listing to delivery" },
];

function AnimatedMetric({ value, suffix, label }: (typeof metrics)[number]) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = requestAnimationFrame(() => setCurrent(value));
      return () => cancelAnimationFrame(frame);
    }

    const duration = 1400;
    const startedAt = performance.now();
    const animate = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setCurrent(value * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const formatted = Number.isInteger(value)
    ? Math.round(current).toLocaleString("id-ID")
    : current.toFixed(2);

  return (
    <div className="px-4 py-2 text-center md:px-8">
      <p className="text-xl font-black text-[#245A1F]">{formatted}{suffix}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </div>
  );
}

export function ImpactMetrics() {
  return (
    <section className="border-y border-slate-100 bg-[#F6F8F4]">
      <div className="section grid grid-cols-2 divide-x divide-slate-200 py-7 md:grid-cols-4">
        {metrics.map((metric) => <AnimatedMetric key={metric.label} {...metric} />)}
      </div>
    </section>
  );
}
