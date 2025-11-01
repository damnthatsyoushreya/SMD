export interface AnalysisResult {
  id: string;
  message: string;
  sentiment: "positive" | "neutral" | "negative";
  toxicity: "safe" | "moderate" | "toxic";
  confidence: number;
  timestamp: Date;
}