import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

interface MessageFormProps {
  onMessageCreated: () => void;
}

export const MessageForm = ({ onMessageCreated }: MessageFormProps) => {
  const [username, setUsername] = useState("");
  const [channel, setChannel] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim() || !channel.trim() || !message.trim()) {
      toast({
        title: "Error",
        description: "All fields are required",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('https://bpknkuziqhaisggrhbnd.supabase.co/functions/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
          'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
        },
        body: JSON.stringify({
          username: username.trim(),
          channel: channel.trim(),
          message: message.trim(),
        }),
      });

      if (!response.ok) throw new Error('Failed to create message');

      toast({
        title: "Success",
        description: "Message created successfully",
      });

      // Reset form
      setUsername("");
      setChannel("");
      setMessage("");
      
      // Trigger refresh of messages list
      onMessageCreated();
    } catch (error) {
      console.error('Error creating message:', error);
      toast({
        title: "Error",
        description: "Failed to create message",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6 shadow-card">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-gradient-primary rounded-lg shadow-glow">
          <Plus className="h-5 w-5 text-primary-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Create New Message</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              maxLength={100}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="channel">Channel</Label>
            <Input
              id="channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              placeholder="Enter channel"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message"
            rows={3}
            maxLength={2000}
          />
        </div>

        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full md:w-auto"
        >
          {isSubmitting ? "Creating..." : "Create Message"}
        </Button>
      </form>
    </Card>
  );
};