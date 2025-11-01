import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MessageSquare, TrendingUp, Shield, Clock } from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";

interface AnalysisResultsProps {
  analysis: AnalysisResult;
}

export const AnalysisResults = ({ analysis }: AnalysisResultsProps) => {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "bg-success text-success-foreground";
      case "negative": return "bg-destructive text-destructive-foreground";
      default: return "bg-warning text-warning-foreground";
    }
  };

  const getToxicityColor = (toxicity: string) => {
    switch (toxicity) {
      case "safe": return "bg-success text-success-foreground";
      case "toxic": return "bg-destructive text-destructive-foreground";
      default: return "bg-warning text-warning-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-foreground">Analysis Results</h2>
      
      <div className="grid gap-6 md:grid-cols-2">
        {/* Message Display */}
        <Card className="p-6 shadow-card">
          <div className="flex items-start space-x-3">
            <MessageSquare className="h-5 w-5 text-primary mt-1" />
            <div className="flex-1">
              <h3 className="font-medium text-foreground mb-2">Original Message</h3>
              <p className="text-muted-foreground bg-muted p-3 rounded-md">
                "{analysis.message}"
              </p>
              <div className="flex items-center space-x-2 mt-3 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{analysis.timestamp.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Analysis Metrics */}
        <Card className="p-6 shadow-card">
          <h3 className="font-medium text-foreground mb-4">Analysis Metrics</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Sentiment</span>
                </div>
                <Badge className={getSentimentColor(analysis.sentiment)}>
                  {analysis.sentiment}
                </Badge>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Toxicity</span>
                </div>
                <Badge className={getToxicityColor(analysis.toxicity)}>
                  {analysis.toxicity}
                </Badge>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Confidence</span>
                <span className="text-sm text-muted-foreground">
                  {Math.round(analysis.confidence * 100)}%
                </span>
              </div>
              <Progress value={analysis.confidence * 100} className="h-2" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};