import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface DashboardCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  type?: 'default' | 'income' | 'expense';
  className?: string;
}

export function DashboardCard({ title, amount, icon: Icon, type = 'default', className }: DashboardCardProps) {
  const formattedAmount = new Intl.NumberFormat('ms-MY', {
    style: 'currency',
    currency: 'MYR',
  }).format(amount);

  return (
    <Card className={cn("overflow-hidden border-none shadow-sm", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={cn("p-2 rounded-full", {
            "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400": type === 'income',
            "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400": type === 'expense',
            "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400": type === 'default',
        })}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold font-heading", {
             "text-emerald-600 dark:text-emerald-400": type === 'income',
             "text-rose-600 dark:text-rose-400": type === 'expense',
        })}>
          {formattedAmount}
        </div>
      </CardContent>
    </Card>
  );
}
