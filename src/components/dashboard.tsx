import { CalendarDays } from "lucide-react";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, period, children }: {
  title: string; description: string; period?: [string, string]; children?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div><h1>{title}</h1><p>{description}</p></div>
      {period && <span className="date-chip numeric"><CalendarDays size={15} aria-hidden="true" />{formatDate(period[0])} – {formatDate(period[1])}</span>}
      {children}
    </header>
  );
}

export function Panel({ title, description, legend, children }: {
  title: string; description: string; legend?: ReactNode; children: ReactNode;
}) {
  return (
    <Card className="panel !gap-3 !py-4">
      <CardHeader>
        <div className="panel-head">
          <div>
            <CardTitle className="section-title"><h2>{title}</h2></CardTitle>
            <CardDescription className="section-copy mt-1">{description}</CardDescription>
          </div>
          {legend}
        </div>
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  );
}

export function Metrics({ items }: { items: { label: string; value: string; note: string; tone?: string }[] }) {
  return (
    <Card className="panel !py-0">
      <dl className={cn("metrics numeric", items.length === 3 && "three")}>
        {items.map(({ label, value, note, tone }) => (
          <div className="metric" key={label}>
            <dt>{label}</dt><dd><span className={tone}>{value}</span><small>{note}</small></dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
