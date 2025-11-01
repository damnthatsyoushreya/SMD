import { Card } from "@/components/ui/card";
import { TrendingUp, Shield, AlertTriangle, CheckCircle } from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";

interface DashboardStatsProps {
  messages: AnalysisResult[];
}

export const DashboardStats = ({ messages }: DashboardStatsProps) => {
  const totalMessages = messages.length;
  const safeMessages = messages.filter(m => m.toxicity === "safe").length;
  const toxicMessages = messages.filter(m => m.toxicity === "toxic").length;
  const positiveMessages = messages.filter(m => m.sentiment === "positive").length;

  const safePercentage = totalMessages > 0 ? Math.round((safeMessages / totalMessages) * 100) : 0;
  const positivePercentage = totalMessages > 0 ? Math.round((positiveMessages / totalMessages) * 100) : 0;

  const stats = [
    {
      title: "Total Messages",
      value: totalMessages,
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Safe Messages",
      value: `${safePercentage}%`,
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Toxic Messages",
      value: toxicMessages,
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: "Positive Sentiment",
      value: `${positivePercentage}%`,
      icon: Shield,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index} className="p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            </div>
            <div className={`p-3 rounded-full ${stat.bgColor}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};