import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, CheckCircle } from "lucide-react";

interface MessageFileUploadProps {
  onMessagesImported: () => void;
}

interface ParsedMessage {
  username: string;
  channel: string;
  message: string;
  date?: string;
  sentiment?: string;
}

export const MessageFileUpload = ({ onMessagesImported }: MessageFileUploadProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string>("");
  const { toast } = useToast();

  const parseCSV = (text: string): ParsedMessage[] => {
    const lines = text.trim().split('\n');
    const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
    
    const messages: ParsedMessage[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      if (values.length >= 3) {
        const message: ParsedMessage = {
          username: values[headers.indexOf('username')] || values[0],
          channel: values[headers.indexOf('channel')] || values[1],
          message: values[headers.indexOf('message')] || values[2],
          date: values[headers.indexOf('date')],
          sentiment: values[headers.indexOf('sentiment')]
        };
        messages.push(message);
      }
    }
    return messages;
  };

  const parseJSON = (text: string): ParsedMessage[] => {
    const data = JSON.parse(text);
    if (Array.isArray(data)) {
      return data.map(item => ({
        username: item.username || item.user || item.from || 'Unknown',
        channel: item.channel || item.room || item.group || 'General',
        message: item.message || item.text || item.content || '',
        date: item.date || item.timestamp || item.time,
        sentiment: item.sentiment
      }));
    }
    return [];
  };

  const parseTXT = (text: string): ParsedMessage[] => {
    // Simple format: each line is "username: message"
    const lines = text.trim().split('\n');
    return lines
      .filter(line => line.includes(':'))
      .map(line => {
        const [username, ...messageParts] = line.split(':');
        return {
          username: username.trim(),
          channel: 'Imported',
          message: messageParts.join(':').trim()
        };
      });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);

    try {
      const text = await file.text();
      let messages: ParsedMessage[] = [];

      // Parse based on file extension
      if (file.name.endsWith('.csv')) {
        messages = parseCSV(text);
      } else if (file.name.endsWith('.json')) {
        messages = parseJSON(text);
      } else if (file.name.endsWith('.txt')) {
        messages = parseTXT(text);
      } else {
        throw new Error('Unsupported file format. Please use CSV, JSON, or TXT files.');
      }

      if (messages.length === 0) {
        throw new Error('No valid messages found in the file.');
      }

      // Send messages to API
      const response = await fetch('https://bpknkuziqhaisggrhbnd.supabase.co/functions/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
          'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
        },
        body: JSON.stringify(messages),
      });

      if (!response.ok) throw new Error('Failed to import messages');

      const result = await response.json();

      toast({
        title: "Success",
        description: `Successfully imported ${result.count} messages from ${file.name}`,
      });

      setFileName("");
      onMessagesImported();
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process file",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="p-6 shadow-card">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-gradient-primary rounded-lg shadow-glow">
          <Upload className="h-5 w-5 text-primary-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Import Messages from File</h2>
      </div>

      <div className="space-y-4">
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
          <Label htmlFor="file-upload" className="cursor-pointer">
            <div className="flex flex-col items-center space-y-3">
              <FileText className="h-12 w-12 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supports CSV, JSON, and TXT files
                </p>
              </div>
              {fileName && (
                <div className="flex items-center space-x-2 text-sm text-success">
                  <CheckCircle className="h-4 w-4" />
                  <span>{fileName}</span>
                </div>
              )}
            </div>
            <input
              id="file-upload"
              type="file"
              accept=".csv,.json,.txt"
              onChange={handleFileUpload}
              disabled={isProcessing}
              className="hidden"
            />
          </Label>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-2">Supported formats:</p>
          <ul className="space-y-1 ml-4 list-disc">
            <li><strong>CSV:</strong> username,channel,message,date,sentiment</li>
            <li><strong>JSON:</strong> Array of objects with username, channel, message fields</li>
            <li><strong>TXT:</strong> Lines in format "username: message"</li>
          </ul>
        </div>

        {isProcessing && (
          <Button disabled className="w-full">
            Processing file...
          </Button>
        )}
      </div>
    </Card>
  );
};
