import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Info } from "lucide-react";
import { formatShortDate } from "@/lib/presentation";

export function PageHeading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

export function DataPeriod({ dates }: { dates: readonly string[] }) {
  return <Badge variant="outline" className="period-badge">
    {formatShortDate(dates[0])} – {formatShortDate(dates[dates.length - 1])}
  </Badge>;
}

export function Panel({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <h2 className="panel-title">{title}</h2>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function WeightNotice({ unknown, invalid }: { unknown: string[]; invalid: boolean }) {
  if (!unknown.length && !invalid) return null;
  return (
    <Alert>
      <Info aria-hidden="true" />
      <AlertTitle>Wagi z adresu</AlertTitle>
      <AlertDescription>
        {invalid ? "Nieprawidłowe wagi. Użyto portfela domyślnego." : null}
        {unknown.length ? ` Pominięto nieznane tickery: ${unknown.join(", ")}.` : null}
      </AlertDescription>
    </Alert>
  );
}

export function MetricStrip({ metrics }: { metrics: { label: string; value: string; detail: string; tone?: string; id?: string }[] }) {
  return (
    <div className="metric-strip">
      {metrics.map(({ label, value, detail, tone, id }) => (
        <Card key={label} size="sm">
          <CardContent>
            <dl className="metric">
              <dt>{label}</dt>
              <dd data-testid={id} className={tone}>{value}</dd>
              <dd className="metric-detail">{detail}</dd>
            </dl>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
