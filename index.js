export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ua = request.headers.get('user-agent') || '';
    const clientDomain = url.hostname;
    const apiKey = url.searchParams.get('key'); // Clients add ?key=theirpaidkey

    // Get whitelisted clients from KV (you add paid ones here)
    let allowed = await env.CLIENT_KV.get('paid_clients') || '{"domains":["your-worker.workers.dev"],"keys":["freekey"]}';
    allowed = JSON.parse(allowed);

    // Check domain or key
    const isAllowed = allowed.domains.includes(clientDomain) || allowed.keys.includes(apiKey);
    if (!isAllowed) {
      return new Response('Access Denied - Pay to Use', { status: 403 });
    }

    // Bot check (add more like IP geo later)
    const isBot = ua.toLowerCase().includes('bot') || ua.toLowerCase().includes('crawler') || ua.toLowerCase().includes('google');
    if (isBot) {
      // White page for bots/mods
      return new Response('<html><body><h1>Standard Page</h1><p>Nothing to see here.</p></body></html>', {
        headers: { 'Content-Type': 'text/html' }
      });
    } else {
      // Real page for users (customize per client later)
      return new Response('<html><body><h1>Your Paid Landing Page</h1><p>Welcome, real user!</p></body></html>', {
        headers: { 'Content-Type': 'text/html' }
      });
    }
  },
};
