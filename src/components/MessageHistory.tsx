import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, MessageSquare } from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";

interface MessageHistoryProps {
  messages: AnalysisResult[];
}

export const MessageHistory = ({ messages }: MessageHistoryProps) => {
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
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-foreground">Message History</h2>
      
      <Card className="shadow-card">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-4">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h3 className="font-medium text-foreground">Recent Analyses</h3>
            <Badge variant="secondary">{messages.length}</Badge>
          </div>
          
          <ScrollArea className="h-[400px]">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className="p-4 border border-border rounded-lg bg-background hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between space-x-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground line-clamp-2 mb-2">
                        "{message.message}"
                      </p>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {message.timestamp.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2">
                      <Badge 
                        className={getSentimentColor(message.sentiment)}
                      >
                        {message.sentiment}
                      </Badge>
                      <Badge 
                        className={getToxicityColor(message.toxicity)}
                      >
                        {message.toxicity}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mt-2 text-xs text-muted-foreground">
                    Confidence: {Math.round(message.confidence * 100)}%
                  </div>
                </div>
              ))}
              
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No messages analyzed yet</p>
                  <p className="text-sm text-muted-foreground">
                    Start by entering a message above
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </Card>
    </div>
  );
};