// Netlify Serverless Function: RedGifs Auth Token
// Route: /api/redgifs/auth  →  /.netlify/functions/rg-auth
//
// This runs server-side on Netlify's infrastructure.
// CORS does not exist here — we can call api.redgifs.com directly.

exports.handler = async function (event, context) {
    // Only allow GET
    if (event.httpMethod !== 'GET') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const res = await fetch('https://api.redgifs.com/v2/auth/temporary', {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Origin': 'https://www.redgifs.com',
                'Referer': 'https://www.redgifs.com/'
            }
        });

        if (!res.ok) {
            console.error(`RedGifs auth returned ${res.status}`);
            return {
                statusCode: res.status,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ error: `RedGifs returned ${res.status}` })
            };
        }

        const data = await res.json();

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=86400' // Token valid 24h, cache it
            },
            body: JSON.stringify(data)
        };
    } catch (err) {
        console.error('RG Auth Function error:', err);
        return {
            statusCode: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: err.message })
        };
    }
};
