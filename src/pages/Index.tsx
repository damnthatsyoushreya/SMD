import { useState } from "react";
import { Header } from "@/components/Header";
import { MessageForm } from "@/components/MessageForm";
import { MessageFileUpload } from "@/components/MessageFileUpload";
import { MessageTable } from "@/components/MessageTable";

const Index = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleMessageCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-hero bg-clip-text text-transparent">
            Message Management Dashboard
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Create, manage, and moderate messages with advanced filtering and controls
          </p>
        </div>

        {/* Message Creation Form */}
        <div className="max-w-4xl mx-auto">
          <MessageForm onMessageCreated={handleMessageCreated} />
        </div>

        {/* File Upload */}
        <div className="max-w-4xl mx-auto">
          <MessageFileUpload onMessagesImported={handleMessageCreated} />
        </div>

        {/* Messages Table */}
        <div className="max-w-6xl mx-auto">
          <MessageTable refreshTrigger={refreshTrigger} />
        </div>
      </main>
    </div>
  );
};

export default Index;