import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Send, AlertTriangle } from "lucide-react";

interface MessageInputProps {
  onAnalyze: (message: string) => void;
}

export const MessageInput = ({ onAnalyze }: MessageInputProps) => {
  const [message, setMessage] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsAnalyzing(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    onAnalyze(message);
    setMessage("");
    setIsAnalyzing(false);
  };

  return (
    <Card className="p-6 shadow-card">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
            Message to Analyze
          </label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter a message to analyze for sentiment and toxicity..."
            className="min-h-[120px]"
            disabled={isAnalyzing}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <AlertTriangle className="h-4 w-4" />
            <span>Analysis results are for demonstration purposes</span>
          </div>
          
          <Button 
            type="submit" 
            disabled={!message.trim() || isAnalyzing}
            className="min-w-[120px]"
          >
            {isAnalyzing ? (
              "Analyzing..."
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Analyze
              </>
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
};