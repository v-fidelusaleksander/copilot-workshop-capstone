import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";

export function PageHeading({ section, title, description, from, to }: {
  section: string; title: string; description: string; from: string; to: string;
}) {
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">{section}</p>
        <h1>{title}</h1>
        <p className="intro">{description}</p>
      </div>
      <div className="date-chip"><CalendarDays size={15} aria-hidden="true" />{formatDate(from)} – {formatDate(to)}</div>
    </header>
  );
}

export function Metric({ label, value, note, icon: Icon, tone }: {
  label: string; value: string; note: string; icon: LucideIcon; tone?: "positive" | "negative";
}) {
  return (
    <Card className="metric">
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <Icon size={16} aria-hidden="true" className="metric-icon" />
      </CardHeader>
      <CardContent>
        <p className="metric-value" data-tone={tone}>{value}</p>
        <p className="metric-note">
          {tone === "positive" && <ArrowUpRight size={14} aria-hidden="true" />}
          {tone === "negative" && <ArrowDownRight size={14} aria-hidden="true" />}
          {note}
        </p>
      </CardContent>
    </Card>
  );
}

export function Panel({ title, description, children, extra }: {
  title: string; description: string; children: ReactNode; extra?: ReactNode;
}) {
  return (
    <Card className="panel">
      <CardHeader>
        <div>
          <CardTitle><h2>{title}</h2></CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {extra}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
