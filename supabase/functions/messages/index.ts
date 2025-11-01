import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface Message {
  id?: number;
  username: string;
  channel: string;
  date?: string;
  message: string;
  sentiment?: string;
  flagged?: boolean;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const url = new URL(req.url);
    const method = req.method;
    const pathParts = url.pathname.split('/').filter(part => part);
    
    console.log(`${method} request to ${url.pathname}`);

    switch (method) {
      case 'GET': {
        // Get all messages with optional filters
        const channel = url.searchParams.get('channel');
        const username = url.searchParams.get('username');
        const limit = url.searchParams.get('limit');
        const flagged = url.searchParams.get('flagged');

        let query = supabaseClient
          .from('messages')
          .select('*')
          .order('date', { ascending: false });

        if (channel) {
          query = query.eq('channel', channel);
        }
        if (username) {
          query = query.eq('username', username);
        }
        if (flagged !== null && flagged !== undefined) {
          query = query.eq('flagged', flagged === 'true');
        }
        if (limit) {
          query = query.limit(parseInt(limit));
        }

        const { data, error } = await query;

        if (error) {
          console.error('Error fetching messages:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        return new Response(
          JSON.stringify({ data, count: data?.length || 0 }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      case 'POST': {
        // Create new message(s) - supports both single and bulk creation
        const body = await req.json();
        const isBulk = Array.isArray(body);
        const messagesData: Partial<Message>[] = isBulk ? body : [body];

        // Validate all messages
        for (const messageData of messagesData) {
          if (!messageData.username || !messageData.channel || !messageData.message) {
            return new Response(
              JSON.stringify({ 
                error: 'Missing required fields: username, channel, and message are required' 
              }),
              { 
                status: 400, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            );
          }

          if (messageData.username.length > 100) {
            return new Response(
              JSON.stringify({ error: 'Username must be less than 100 characters' }),
              { 
                status: 400, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            );
          }

          if (messageData.message.length > 2000) {
            return new Response(
              JSON.stringify({ error: 'Message must be less than 2000 characters' }),
              { 
                status: 400, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            );
          }
        }

        // Prepare messages for insertion
        const messagesToInsert = messagesData.map(msg => ({
          username: msg.username!.trim(),
          channel: msg.channel!.trim(),
          message: msg.message!.trim(),
          sentiment: msg.sentiment || 'Neutral',
          flagged: msg.flagged || false,
          date: msg.date || new Date().toISOString()
        }));

        const { data, error } = await supabaseClient
          .from('messages')
          .insert(messagesToInsert)
          .select();

        if (error) {
          console.error('Error creating message(s):', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        return new Response(
          JSON.stringify({ 
            data: isBulk ? data : data[0],
            count: data.length 
          }),
          { 
            status: 201, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      case 'PUT':
      case 'PATCH': {
        // Update message (primarily for flagged field)
        const messageId = pathParts[pathParts.length - 1];
        
        if (!messageId || isNaN(Number(messageId))) {
          return new Response(
            JSON.stringify({ error: 'Valid message ID is required' }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        const updateData: Partial<Message> = await req.json();

        const { data, error } = await supabaseClient
          .from('messages')
          .update(updateData)
          .eq('id', Number(messageId))
          .select();

        if (error) {
          console.error('Error updating message:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        if (!data || data.length === 0) {
          return new Response(
            JSON.stringify({ error: 'Message not found' }),
            { 
              status: 404, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        return new Response(
          JSON.stringify({ data: data[0] }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      case 'DELETE': {
        // Delete a message
        const messageId = pathParts[pathParts.length - 1];
        
        if (!messageId || isNaN(Number(messageId))) {
          return new Response(
            JSON.stringify({ error: 'Valid message ID is required' }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        const { data, error } = await supabaseClient
          .from('messages')
          .delete()
          .eq('id', Number(messageId))
          .select();

        if (error) {
          console.error('Error deleting message:', error);
          return new Response(
            JSON.stringify({ error: error.message }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        if (!data || data.length === 0) {
          return new Response(
            JSON.stringify({ error: 'Message not found' }),
            { 
              status: 404, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        return new Response(
          JSON.stringify({ message: 'Message deleted successfully' }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { 
            status: 405, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
    }
  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});