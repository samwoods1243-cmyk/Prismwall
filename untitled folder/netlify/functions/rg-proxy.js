// Netlify Serverless Function: RedGifs API Proxy
// Route: /api/redgifs/proxy/:id  →  /.netlify/functions/rg-proxy
//
// Fetches gif data server-side, completely bypassing CORS.
// The client sends the Bearer token in the Authorization header.

exports.handler = async function (event, context) {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 204,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Authorization, Content-Type',
                'Access-Control-Allow-Methods': 'GET, OPTIONS'
            },
            body: ''
        };
    }

    if (event.httpMethod !== 'GET') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    // Extract the gif ID from the query string or path
    // netlify.toml rewrites /api/redgifs/proxy/GIFID → /.netlify/functions/rg-proxy?id=GIFID
    const gifId = event.queryStringParameters?.id;

    if (!gifId) {
        return {
            statusCode: 400,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: 'Missing gif ID' })
        };
    }

    // Build headers — forward the client's Authorization token
    const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Origin': 'https://www.redgifs.com',
        'Referer': 'https://www.redgifs.com/'
    };

    // Forward the Bearer token from the client
    if (event.headers?.authorization) {
        headers['Authorization'] = event.headers.authorization;
    }

    try {
        const apiUrl = `https://api.redgifs.com/v2/gifs/${encodeURIComponent(gifId)}`;
        const res = await fetch(apiUrl, { method: 'GET', headers });

        if (!res.ok) {
            console.error(`RedGifs API returned ${res.status} for ${gifId}`);
            return {
                statusCode: res.status,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ error: `RedGifs API returned ${res.status}` })
            };
        }

        const data = await res.json();

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600' // Cache gif URLs for 1h
            },
            body: JSON.stringify(data)
        };
    } catch (err) {
        console.error('RG Proxy Function error:', err);
        return {
            statusCode: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: err.message })
        };
    }
};
