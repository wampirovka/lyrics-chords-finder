import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const GENIUS_API_TOKEN = 'XFjwq-FltTeK2q5-CR-DWJIkmjasPE5yIW802BmW9pY5rAOxMmjbU2Oo_N7yvROp';

app.use(cors());
app.use(express.json());

// Search songs endpoint
app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: 'Missing query parameter' });
    }

    const response = await fetch(
      `https://api.genius.com/search?q=${encodeURIComponent(query)}&access_token=${GENIUS_API_TOKEN}`
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Get lyrics endpoint
app.get('/api/lyrics', async (req, res) => {
  try {
    const url = req.query.url;
    if (!url) {
      return res.status(400).json({ error: 'Missing URL parameter' });
    }

    const response = await fetch(url);
    const html = await response.text();
    res.json({ html });
  } catch (error) {
    console.error('Lyrics fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch lyrics' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});