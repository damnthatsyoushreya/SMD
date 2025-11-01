import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Filter, MessageSquare } from "lucide-react";

interface Message {
  id: number;
  username: string;
  channel: string;
  date: string;
  message: string;
  sentiment: string;
  flagged: boolean;
}

interface MessageTableProps {
  refreshTrigger: number;
}

export const MessageTable = ({ refreshTrigger }: MessageTableProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [usernameFilter, setUsernameFilter] = useState("");
  const [channelFilter, setChannelFilter] = useState("");
  const [flaggedFilter, setFlaggedFilter] = useState<string>("all");
  const { toast } = useToast();

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (usernameFilter) params.append('username', usernameFilter);
      if (channelFilter) params.append('channel', channelFilter);
      if (flaggedFilter !== 'all') params.append('flagged', flaggedFilter);

      const url = `https://bpknkuziqhaisggrhbnd.supabase.co/functions/v1/messages${params.toString() ? `?${params.toString()}` : ''}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
          'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch messages');

      const result = await response.json();
      setMessages(result.data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to fetch messages",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [refreshTrigger, usernameFilter, channelFilter, flaggedFilter]);

  const handleToggleFlagged = async (messageId: number, currentFlagged: boolean) => {
    try {
      const response = await fetch(`https://bpknkuziqhaisggrhbnd.supabase.co/functions/v1/messages/${messageId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
          'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
        },
        body: JSON.stringify({ flagged: !currentFlagged }),
      });

      if (!response.ok) throw new Error('Failed to update message');

      toast({
        title: "Success",
        description: `Message ${!currentFlagged ? 'flagged' : 'unflagged'} successfully`,
      });

      fetchMessages();
    } catch (error) {
      console.error('Error updating message:', error);
      toast({
        title: "Error",
        description: "Failed to update message",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMessage = async (messageId: number) => {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
      const response = await fetch(`https://bpknkuziqhaisggrhbnd.supabase.co/functions/v1/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
          'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa25rdXppcWhhaXNnZ3JoYm5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzY5MTQsImV4cCI6MjA3NDY1MjkxNH0.b5qkaGmVk_c_FxpF4e6mDTZHRcVuqz8uCjOZI5aMOYk',
        },
      });

      if (!response.ok) throw new Error('Failed to delete message');

      toast({
        title: "Success",
        description: "Message deleted successfully",
      });

      fetchMessages();
    } catch (error) {
      console.error('Error deleting message:', error);
      toast({
        title: "Error",
        description: "Failed to delete message",
        variant: "destructive",
      });
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive": return "bg-success text-success-foreground";
      case "negative": return "bg-destructive text-destructive-foreground";
      default: return "bg-warning text-warning-foreground";
    }
  };

  return (
    <Card className="shadow-card">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-primary rounded-lg shadow-glow">
            <MessageSquare className="h-5 w-5 text-primary-foreground" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Messages</h2>
        </div>

        {/* Filters */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="username-filter">Filter by Username</Label>
            <Input
              id="username-filter"
              placeholder="Username..."
              value={usernameFilter}
              onChange={(e) => setUsernameFilter(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="channel-filter">Filter by Channel</Label>
            <Input
              id="channel-filter"
              placeholder="Channel..."
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="flagged-filter">Filter by Status</Label>
            <Select value={flaggedFilter} onValueChange={setFlaggedFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Messages</SelectItem>
                <SelectItem value="true">Flagged Only</SelectItem>
                <SelectItem value="false">Not Flagged</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button onClick={fetchMessages} variant="outline" className="w-full">
              <Filter className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No messages found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Sentiment</TableHead>
                  <TableHead>Flagged</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.map((message) => (
                  <TableRow key={message.id}>
                    <TableCell className="font-mono">{message.id}</TableCell>
                    <TableCell className="font-medium">{message.username}</TableCell>
                    <TableCell>{message.channel}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(message.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </TableCell>
                    <TableCell className="max-w-xs truncate" title={message.message}>
                      {message.message}
                    </TableCell>
                    <TableCell>
                      <Badge className={getSentimentColor(message.sentiment)}>
                        {message.sentiment}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={message.flagged}
                        onCheckedChange={() => handleToggleFlagged(message.id, message.flagged)}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteMessage(message.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </Card>
  );
};