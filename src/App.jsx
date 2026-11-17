import { useState, useEffect, useMemo } from 'react';
import { searchMovies } from './services/api';
//Sovellus suosittelee vaihtoehtoja, jotka näytetään herossa pikanappeina.
const POPULAR_SEARCHES = ['Inception', 'Breaking Bad', 'The Witcher', 'Dune', 'Cyberpunk', 'Sherlock'];

export default function App() {
  const [activeTab, setActiveTab] = useState('browse');
  const [query, setQuery] = useState('Walking dead'); //Hakukentässä oletuksena haettuna
  const [movies, setMovies] = useState([]); //lista elokuvista, jotka on haettu.

  const [favorites, setFavourites] = useState(() => {
    //Virheen käsittely
    try {
      const saved = localStorage.getItem('ehaku_favourites'); //Lista suosikiksi laitetuista elokuvista. Tiedot tallentuvat selaimen localStorage-muistiin.
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false); //Lataustilan näyttäminen, vaihtuu true kun hakee apista.
  const [selectedMovie, setSelectedMovie] = useState(null); //Valittu elokuva, jonka tarkemmat tiedot avautuvat erilliseen ikkunaan.
  //Suodatus ja järjestelytilat
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  //Tallentaa suosikit automaattisesti selaimen localstorageen aina kun niitä muuttaa.
  useEffect(() => {
    localStorage.setItem('ehaku_favourites', JSON.stringify(favorites));
  }, [favorites]);
  //hakee elokuvat apista annetulla hakusanalla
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
  //Suorittaa oletushaun heti kun sovellus käynnistyy
  useEffect(() => {
    executeSearch('Walking dead');
  }, []);
  //Käsittelee haun lähettämisen
  const handleFormSubmit = (e) => {
    e.preventDefault();
    executeSearch(query);
  };
  //käsittelee pikahakujen klikkauksen.
  const handleTagClick = (tag) => {
    setQuery(tag);
    setActiveTab('browse');
    executeSearch(tag);
  };
  // lisää tai poistaa elokuvan suosikeista
  const toggleFavorite = (e, movie) => {
    e.stopPropagation();
    setFavourites((prev) => {
      const exists = prev.some((fav) => fav.id === movie.id);
      if (exists) {
        return prev.filter((fav) => fav.id !== movie.id);
      }
      return [...prev, movie];
    });
  };
  // Tarkistaa onko elokuva jo lisätty suosikkeihin
  const isFavorite = (id) => favorites.some((fav) => fav.id === id);
  // Määrittää näytetäänkö hakutuloksia vai suosikkilistaa riippuen aktiivisesta välilehdestä
  const sourceList = activeTab === 'browse' ? movies : favorites;
  // Kerää kaikki saatavilla olevat julkaisuvuodet suodatinvalikko varten
  const availableGenres = useMemo(() => {
    const genreSet = new Set();
    sourceList.forEach((m) => m.genres?.forEach((g) => genreSet.add(g)));
    return Array.from(genreSet).sort();
  }, [sourceList]);
  // suodattaa ja lajittelee elokuvat genren, vuoden ja lajittelu valinnan mukaan
  const availableYears = useMemo(() => {
    const yearsSet = new Set();
    sourceList.forEach((m) => {
      if (m.premiered && m.premiered !== 'Tuntematon') {
        yearsSet.add(m.premiered);
      }
    });
    return Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  }, [sourceList]);

  const filteredMovies = useMemo(() => {
    let list = [...sourceList];

    if (selectedGenre !== 'all') {
      list = list.filter((m) => m.genres?.includes(selectedGenre));
    }
    if (selectedYear !== 'all') {
      list = list.filter((m) => m.premiered === selectedYear);
    }
    if (sortBy === 'rating') {
      list.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
    } else if (sortBy === 'year') {
      list.sort((a, b) => (parseInt(b.premiered) || 0) - (parseInt(a.premiered) || 0));
    }

    return list;
  }, [sourceList, selectedGenre, selectedYear, sortBy]);

  //Tailwindillä tehty ulkonäkö.
  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 font-sans selection:bg-pink-500/30 selection:text-pink-200">
      <header className="sticky top-0 z-30 bg-[#060913]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div
            onClick={() => setActiveTab('browse')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white leading-none">Elokuvahaku</h1>
              <span className="text-[10px] font-semibold tracking-widest uppercase text-amber-500/90">
                ELOKUVA- & SARJA hakuun
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('browse')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'browse'
                  ? 'bg-slate-800/90 text-white border border-slate-700 shadow-inner'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              Selaa & hae
            </button>

            <button 
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === 'favorites'
                  ? 'bg-slate-800/90 text-white border border-slate-700 shadow-inner'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              Suosikit
              {favorites.length > 0 && (
               <span className="ml-0.5 px-2 py-0.5 text-xs rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  {favorites.length}
                </span> 
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === 'browse' && (
          <section className="relative rounded-3xl border border-slate-800/90 bg-gradient-to-b from-[#111625] via-[#0e1220] to-[#130e1c] p-8 md:p-12 mb-8 text-center shadow-2xl overflow-hidden">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-400 text-xs font-medium mb-6 shadow-sm">
              <span>Löydä haluamasi elokuva tai sarja reaaliaikaisesti</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
              Löydä seuraava{' '}
              <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                suosikkielokuvasi
              </span>{' '}
              tai sarjasi
            </h2>

            <p className="max-w-2xl mx-auto text-slate-400 text-sm sm:text-base mb-8 leading-relaxed">
              Hae tuhansien elokuvien ja sarjojen joukosta, suodata genren tai julkaisuvuoden
              mukaan ja tallenna parhaat löydöt omalle suosikkilistallesi.
            </p>
            <form onSubmit={handleFormSubmit} className="max-w-2xl mx-auto mb-6">
              <div className="flex items-center bg-[#070a12] border border-slate-700/80 focus-within:border-amber-500/70 rounded-2xl p-1.5 pl-4 shadow-lg transition">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Kirjoita elokuvan tai sarjan nimi..."
                  className="w-full bg-transparent px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none text-sm sm:text-base"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="p-2 text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    ✕
                  </button>
                )}
                <button
                  type='submit'
                  className='px-6 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 shadow-lg shadow-orange-500/25 transition cursor-pointer shrink-0'
                >
                  Hae
                </button>
              </div>
            </form>

            <div className='flex flex-wrap items-center justify-center gap-2 text-xs'>
              <span className='text-slate-500 mr-1'>Suositut haut:</span>
              {POPULAR_SEARCHES.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagClick(tag)}
                  className='px-3.5 py-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 transition cursor-pointer'
                >
                  {tag}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className='flex flex-wrap items-center justify-between gap-4 bg-[#0d111d] border border-slate-800/90 rounded-2xl px-5 py-3.5 mb-8'>
          <div className='flex flex-wrap items-center gap-3'>
            <span className='text-sm font-medium text-slate-300'>Suodata:</span>

            <select 
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className='bg-[#070a12] border border-slate-700/80 text-slate-200 text-sm rounded-xl px-3.5 py-2 focus:outline-none cursor-pointer'
            >
              <option value="all">Kaikki genret</option>
              {availableGenres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}  
            </select>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-[#070a12] border border-slate-700/80 text-slate-200 text-sm rounded-xl px-3.5 py-2 focus:outline-none cursor-pointer"
            >
              <option value="all">Kaikki vuodet</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#070a12] border border-slate-700/80 text-slate-200 text-sm rounded-xl px-3.5 py-2 focus:outline-none cursor-pointer"
            >
              <option value="default">Oletusjärjestys</option>
              <option value="rating">Paras arvosana ensin</option>
              <option value="year">Uusin ensin</option>
            </select>
          </div>
          <div className="text-sm text-slate-400">
            Näytetään <span className="font-bold text-white">{filteredMovies.length}</span> tulosta
          </div>
        </section>

        {loading && (
          <div className='text-center py-16 text-slate-400'>
            <div className='inline-block w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3' />
            <p>Haetaan elokuvia ja sarjoja...</p>
          </div>
        )}

        {!loading && filteredMovies.length === 0 && (
          <div className="text-center py-16 bg-[#0d111d] border border-slate-800/80 rounded-3xl">
            <p className="text-lg font-medium text-slate-300 mb-2">
              {activeTab === 'favorites' ? 'Suosikkilistasi on vielä tyhjä' : 'Ei hakutuloksia'}
            </p>
          </div>
        )}

        {!loading && filteredMovies.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMovies.map((movie) => {
              const fav = isFavorite(movie.id);
              return (
                <article
                  key={movie.id}
                  onClick={() => setSelectedMovie(movie)}
                  className="group relative bg-[#0d111d] border border-slate-800/90 hover:border-amber-500/50 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
                >
                  <div className="relative h-80 overflow-hidden bg-slate-900">
                    <img
                      src={movie.image}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-slate-700/70 text-xs font-semibold text-amber-400">
                      <span>★</span>
                      <span>{movie.rating !== 'Ei arviota' ? movie.rating : 'N/A'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, movie)}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-xl backdrop-blur-md border flex items-center justify-center transition cursor-pointer ${
                        fav
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-500'
                          : 'bg-black/60 border-slate-700/70 text-slate-300 hover:text-white'
                      }`}
                    >
                      ♥
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h3 className="font-bold text-lg text-white group-hover:text-amber-400 transition line-clamp-1">
                          {movie.title}
                        </h3>
                        <span className="text-xs font-medium text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md shrink-0">
                          {movie.premiered}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                        {movie.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {movie.genres?.map((genre, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-slate-800/90 text-slate-300 border border-slate-700/70"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {selectedMovie && (
        <div
          onClick={() => setSelectedMovie(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0d111d] border border-slate-700/80 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            <div className="flex flex-col sm:flex-row">
              <img
                src={selectedMovie.image}
                alt={selectedMovie.title}
                className="w-full sm:w-64 h-72 sm:h-auto object-cover"
              />
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h2 className="text-2xl font-bold text-white">{selectedMovie.title}</h2>
                    <button
                      onClick={() => setSelectedMovie(null)}
                      className="text-slate-400 hover:text-white text-xl cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mb-4">
                    <span className="text-amber-400 font-semibold">★ {selectedMovie.rating}</span>
                    <span>•</span>
                    <span>Julkaistu: {selectedMovie.premiered}</span>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed mb-6 max-h-48 overflow-y-auto">
                    {selectedMovie.summary}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={(e) => toggleFavorite(e, selectedMovie)}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm border transition cursor-pointer ${
                      isFavorite(selectedMovie.id)
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                        : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                    }`}
                  >
                    {isFavorite(selectedMovie.id) ? '♥ Suosikeissa' : '♡ Lisää suosikkeihin'}
                  </button>
                  <button
                    onClick={() => setSelectedMovie(null)}
                    className="py-2.5 px-6 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-amber-500 to-rose-600 hover:opacity-90 transition cursor-pointer"
                  >
                    Sulje
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}