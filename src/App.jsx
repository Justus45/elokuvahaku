import { useState, useEffect, useMemo } from 'react';
import { searchMovies } from './services/api';

const POPULAR_SEARCH = ['Inception', 'Breaking Bad', 'The Witcher', 'Dune', 'Cyberpunk', 'Sherlock'];


export default function App() {
  const [activeTab, setActiveTab] = useState('browse')
  const [query, setQuery] = useState('Star');
  const [movies, setMovies] = useState([]);

  const [favorites, setFavourites] = useState(() => {
    try {
      const saved = localStorage.getItem('ehaku_favourites')
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);

  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    localStorage.setItem('ehaku_favourites', JSON.stringify(favorites));
  }, [favorites]);

  const executeSearch = async (searchTerm) => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setSelectedGenre('all');
    setSelectedYear('all');
    setSortBy('default');
    const results = await searchMovies(searchTerm);
    setMovies(results);
    setLoading(false);

  };

  useEffect(() => {
    executeSearch('Star');
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleTagClick = (tag) => {
    setQuery(tag);
    setActiveTab('browse');
    executeSearch(tag);
  }

  return (
    <div className="flex flex-col min-h-screen text-left w-full">
      <header className="flex justify-between items-center px-8 py-4 border-b border-[var(--border)] bg-[var(--bg)] sticky top-0 z-10 shadow-sm">
        <h1 className="!my-0 text-xl font-bold flex items-center gap-2">
          <span className="text-[var(--accent)]">Elokuvahaku</span>
        </h1>
      </header>

      <main className="flex-1 p-8 max-w-5xl mx-auto w-full">
        <div>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">Etsi elokuvia ja sarjoja</h2>
            <p className="text-sm opacity-75">Hae elokuvia reaaliaikaisesti</p>
          </div>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-xl mx-auto mb-10">
            <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Kirjoita sarjan tai elokuvan nimi...'
            className="flex-1 px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--code-bg)] text-[var(--text-h)] focus:outline-none focus:border-[var(--accent)]"
            />

            <button
            type='submit'
            className='px-6 py-3 rounded-lg font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition cursor-pointer'
            >
              hae
            </button>
          </form>
          {loading && <p className='text-center opacity-70'>Haetaan elokuvia...</p>}
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
            {movies.map((movie) => (
              <div
              key={movie.id}
              onClick={() => setSelectedMovie(movie)}
              className='rounded-xl border border-[var(--border)] bg-[var(--code-bg)] overflow-hidden shadow-md cursor-pointer hover:border-[var(--accent)] transition flex flex-col text-left'
              >
                <img src={movie.image} alt={movie.title} className='w-full h-72 object-cover' />
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className='font-bold text-lg mb-1 text-[var(--text-h)]'>{movie.title}</h3>
                    <p className='text-xs opacity-75 mb-2'>Vuosi: {movie.premiered} | {movie.rating}</p>
                    <div className='flex flex-wrap gap-1 mb-2'>
                      {movie.genres.map((genre, i) => (
                        <span key={i} className='text-[10px] px-2 py-0.5 rounded bg-[var(--accent-bg)] text-[var(--text-h)] border border-[var(--accent-border)]'>
                          {genre}
                        </span>
                        ))}
                    </div>
                  </div>
              </div>
            </div>
          ))}
          </div>
        </div>
      </main>

      {selectedMovie && (
        <div className='fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50'>
          <div className='bg-[var(--bg)] border border-[var(--border)] p-6 rounded-2xl max-w-lg w-full relative text-left shadow-2xl'>
            <button 
            onClick={() => setSelectedMovie(null)}
            className='absolute top-4 right-4 text-xl font-bold opacity-70 hover:opacity-100 cursor-pointer'
            >
              X
            </button>

            <h2 className='text-2xl font-bold mb-2 text-[var(--text-h)]'>{selectedMovie.title}'</h2>
            <p className="text-xs opacity-75 mb-4">Julkaistu: {selectedMovie.premiered} | Arvosana: {selectedMovie.rating}</p>
            <p className="text-sm leading-relaxed mb-6 opacity-90">{selectedMovie.summary}</p>

            <button
            onClick={() => setSelectedMovie(null)}
            className="w-full py-2 rounded-lg bg-[var(--accent)] text-white font-medium cursor-pointer"
            >
              Sulje
            </button>
          </div>
        </div>
      )}
    </div>
  );
}





