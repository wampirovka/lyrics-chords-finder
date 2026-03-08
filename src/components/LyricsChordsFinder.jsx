import React, { useState } from 'react';
import { Search, Moon, Sun, Copy, Check } from 'lucide-react';

const GENIUS_API_TOKEN = 'XFjwq-FltTeK2q5-CR-DWJIkmjasPE5yIW802BmW9pY5rAOxMmjbU2Oo_N7yvROp';

export default function LyricsChordsFinder() {
  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [lyrics, setLyrics] = useState('');
  const [chords, setChords] = useState('');
  const [chordsInput, setChordsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const searchSongs = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError('');
    try {
      // Používáme CORS proxy pro Genius API
      const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
      const geniusUrl = `https://api.genius.com/search?q=${encodeURIComponent(searchQuery)}&access_token=${GENIUS_API_TOKEN}`;
      
      const response = await fetch(proxyUrl + geniusUrl);
      if (!response.ok) throw new Error('API error');
      
      const data = await response.json();
      if (data.response?.hits) {
        setSearchResults(data.response.hits.slice(0, 5));
      } else {
        setError('Žádné výsledky. Zkuste jiný dotaz.');
      }
    } catch (error) {
      console.error('Search error:', error);
      setError('Chyba při hledání. Zkuste to znovu.');
    }
    setLoading(false);
  };

  const fetchLyrics = async (songUrl) => {
    setLoading(true);
    setError('');
    try {
      // Genius lyrics jsou na web stránce, zkusíme je stáhnout
      const response = await fetch(songUrl);
      const html = await response.text();
      
      // Genius HTML parser - najde lyrics v <div> s data-lyrics-container
      const lyricsPattern = /data-lyrics-container="true"[\s\S]*?<\/div>/gi;
      const match = html.match(lyricsPattern);
      
      if (match) {
        let lyricsText = '';
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = match.join('');
        
        const lines = tempDiv.querySelectorAll('[data-lyrics-container="true"] div');
        lines.forEach(line => {
          lyricsText += line.textContent + '\n';
        });

        if (lyricsText.trim()) {
          setLyrics(lyricsText);
        } else {
          setLyrics('Lyrics se nepodařilo načíst. Zkopírujte je ručně ze stránky.');
        }
      } else {
        setLyrics('Lyrics se nepodařilo načíst. Zkopírujte je ručně ze stránky Genius.com.');
      }
    } catch (error) {
      console.error('Lyrics fetch error:', error);
      setLyrics('Chyba při načítání textu. Zkopírujte jej ručně ze Genius.com.');
    }
    setLoading(false);
  };

  const selectSong = (hit) => {
    const song = hit.result;
    setSelectedSong({
      title: song.title,
      artist: song.primary_artist.name,
      url: song.url,
      image: song.song_art_image_url,
    });
    setLyrics('');
    setChords('');
    setChordsInput('');
    setSearchResults([]);
    setSearchQuery('');
    fetchLyrics(song.url);
  };

  const addChords = () => {
    if (chordsInput.trim()) {
      setChords(chordsInput);
      setChordsInput('');
    }
  };

  const copyToClipboard = () => {
    const content = `${selectedSong.title} - ${selectedSong.artist}\n\nAKORDY:\n${chords}\n\nTEXT:\n${lyrics}`;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const goBack = () => {
    setSelectedSong(null);
    setLyrics('');
    setChords('');
    setChordsInput('');
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode 
        ? 'bg-zinc-950 text-white' 
        : 'bg-white text-zinc-950'
    }`}>
      {/* Header */}
      <div className={`sticky top-0 z-50 ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'} border-b`}>
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light tracking-tight">Lyrics & Chords</h1>
            <p className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-zinc-600'}`}>Najdi text a akordy své oblíbené písně</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg transition-colors ${
              darkMode 
                ? 'bg-zinc-800 hover:bg-zinc-700' 
                : 'bg-zinc-100 hover:bg-zinc-200'
            }`}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {!selectedSong ? (
          <>
            {/* Search Form */}
            <form onSubmit={searchSongs} className="mb-12">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Zadej název písně nebo umělce..."
                  className={`w-full px-6 py-4 rounded-xl transition-colors ${
                    darkMode
                      ? 'bg-zinc-800 border-zinc-700 placeholder-zinc-500 focus:bg-zinc-800'
                      : 'bg-zinc-100 border-zinc-300 placeholder-zinc-600 focus:bg-white'
                  } border-2 focus:outline-none focus:border-amber-500`}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-amber-500 hover:text-amber-400 transition-colors disabled:opacity-50"
                >
                  <Search size={24} />
                </button>
              </div>
            </form>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="space-y-3">
                {searchResults.map((hit) => (
                  <button
                    key={hit.result.id}
                    onClick={() => selectSong(hit)}
                    className={`w-full p-4 rounded-lg text-left transition-all hover:scale-102 ${
                      darkMode
                        ? 'bg-zinc-800 hover:bg-zinc-700'
                        : 'bg-zinc-50 hover:bg-zinc-100'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {hit.result.song_art_image_url && (
                        <img
                          src={hit.result.song_art_image_url}
                          alt={hit.result.title}
                          className="w-16 h-16 rounded object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-medium text-lg">{hit.result.title}</h3>
                        <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                          {hit.result.primary_artist.name}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="text-center py-8">
                <p className={darkMode ? 'text-zinc-400' : 'text-zinc-600'}>Hledám...</p>
              </div>
            )}

            {error && (
              <div className="text-center py-8 px-4 bg-red-500 bg-opacity-20 rounded-lg border border-red-500 border-opacity-50">
                <p className="text-red-400">{error}</p>
              </div>
            )}

            {searchResults.length === 0 && searchQuery && !loading && !error && (
              <div className="text-center py-8">
                <p className={darkMode ? 'text-zinc-400' : 'text-zinc-600'}>Žádné výsledky. Zkuste jiný dotaz.</p>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Song Details */}
            <div className="mb-8">
              <button
                onClick={goBack}
                className={`mb-6 text-sm font-medium transition-colors ${
                  darkMode 
                    ? 'text-zinc-400 hover:text-white' 
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                ← Zpět
              </button>

              <div className="flex items-start gap-6 mb-8">
                {selectedSong.image && (
                  <img
                    src={selectedSong.image}
                    alt={selectedSong.title}
                    className="w-32 h-32 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <h2 className="text-4xl font-light mb-2">{selectedSong.title}</h2>
                  <p className={`text-xl mb-4 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {selectedSong.artist}
                  </p>
                  <button
                    onClick={copyToClipboard}
                    disabled={!lyrics}
                    className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-black rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    {copied ? (
                      <>
                        <Check size={16} /> Zkopírováno!
                      </>
                    ) : (
                      <>
                        <Copy size={16} /> Kopírovat vše
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Chords Input */}
              <div className={`p-6 rounded-lg mb-8 ${darkMode ? 'bg-zinc-800' : 'bg-zinc-50'}`}>
                <label className="block text-sm font-medium mb-3">Přidej akordy (z Ultimate Guitar nebo jiného zdroje)</label>
                <textarea
                  value={chordsInput}
                  onChange={(e) => setChordsInput(e.target.value)}
                  placeholder="Např: Am - F - C - G&#10;nebo formát s textem:&#10;[Am] text&#10;[F] text"
                  className={`w-full px-4 py-3 rounded-lg mb-3 font-mono text-sm transition-colors ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-700'
                      : 'bg-white border-zinc-300'
                  } border focus:outline-none focus:border-amber-500`}
                  rows="4"
                />
                <button
                  onClick={addChords}
                  disabled={!chordsInput.trim()}
                  className="w-full px-4 py-2 bg-amber-500 text-black rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Uložit akordy
                </button>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Chords Section */}
              {chords && (
                <div>
                  <h3 className="text-lg font-medium mb-4">🎸 Akordy</h3>
                  <div className={`p-6 rounded-lg ${darkMode ? 'bg-zinc-800' : 'bg-zinc-50'} whitespace-pre-wrap font-mono text-sm leading-relaxed`}>
                    {chords}
                  </div>
                </div>
              )}

              {/* Lyrics Section */}
              <div>
                <h3 className="text-lg font-medium mb-4">📝 Text</h3>
                <div className={`p-6 rounded-lg ${darkMode ? 'bg-zinc-800' : 'bg-zinc-50'} whitespace-pre-wrap leading-relaxed`}>
                  {lyrics || (loading ? 'Načítám text...' : 'Text se nepodařilo načíst')}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}