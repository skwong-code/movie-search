import { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';

function App() {
  const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;

  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState<any[]>([]);
  const [boxOffice, setBoxOffice] = useState<any[]>([]);
  const [genreMovies, setGenreMovies] = useState<any[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMovie, setSelectedMovie] = useState<any>(null);
  const [watchProviders, setWatchProviders] = useState<any>(null);
  const [providersLoading, setProvidersLoading] = useState(false);

  const genres = [
    { id: 28, name: "Action" },
    { id: 12, name: "Adventure" },
    { id: 16, name: "Animation" },
    { id: 35, name: "Comedy" },
    { id: 18, name: "Drama" },
    { id: 27, name: "Horror" },
    { id: 878, name: "Sci-Fi" },
    { id: 53, name: "Thriller" },
  ];

  const fetchBoxOffice = async () => {
    if (!TMDB_TOKEN) return;
    try {
      const res = await axios.get('https://api.themoviedb.org/3/movie/popular', {
        headers: { Authorization: `Bearer ${TMDB_TOKEN}` }
      });
      setBoxOffice(res.data.results.slice(0, 6));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchGenreMovies = async (genreId: number) => {
    setLoading(true);
    setError('');
    setSelectedGenre(genreId);
    setMovies([]);

    try {
      const res = await axios.get(`https://api.themoviedb.org/3/discover/movie?with_genres=${genreId}`, {
        headers: { Authorization: `Bearer ${TMDB_TOKEN}` }
      });
      setGenreMovies(res.data.results);
    } catch (err) {
      setError("Failed to load genre movies.");
    }
    setLoading(false);
  };

  const searchMovies = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setError('');
    setSelectedGenre(null);
    setGenreMovies([]);

    try {
      const res = await axios.get(`https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(searchTerm)}`, {
        headers: { Authorization: `Bearer ${TMDB_TOKEN}` }
      });
      setMovies(res.data.results);
    } catch (err) {
      setError("Search failed.");
    }
    setLoading(false);
  };

  const resetToPopular = () => {
    setSelectedGenre(null);
    setGenreMovies([]);
    setMovies([]);
    setSearchTerm('');
  };

    // Fetch Where to Watch
  const fetchWatchProviders = async (movieId: number) => {
    setProvidersLoading(true);
    setWatchProviders(null);

    try {
      const res = await axios.get(`https://api.themoviedb.org/3/movie/${movieId}/watch/providers`, {
        headers: { Authorization: `Bearer ${TMDB_TOKEN}` }
      });
      setWatchProviders(res.data.results.US || null);
    } catch (err) {
      console.error("Watch providers failed", err);
      setWatchProviders(null);
    }
    setProvidersLoading(false);
  };

const openModal = (movie: any) => {
    setSelectedMovie(movie);
    fetchWatchProviders(movie.id);   // ← Add this line
  };

  const closeModal = () => {
    setSelectedMovie(null);
    setWatchProviders(null);
  };

  useEffect(() => {
    fetchBoxOffice();
  }, []);

  return (
    <div className="min-vh-100" style={{ background: 'linear-gradient(to bottom, #0a0a2a, #000428)', color: '#e0f8ff' }}>
      <div className="container py-5">
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold mb-3" style={{ color: '#00f5ff', textShadow: '0 0 20px #00f5ff' }}>
            🎬 Movie Search
          </h1>
          <p className="lead" style={{ color: '#b0e0ff' }}>
            Discover movies • Browse by genre • Powered by TMDB
          </p>
        </div>

        {/* Search Bar */}
        <div className="row justify-content-center mb-5">
          <div className="col-lg-8">
            <div className="input-group input-group-lg">
              <input
                type="text"
                className="form-control"
                placeholder="Search for a movie..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchMovies()}
                style={{ background: '#1a2338', border: '1px solid #00f5ff', color: '#e0f8ff' }}
              />
              <button className="btn btn-primary px-5" onClick={searchMovies}
                      style={{ background: 'linear-gradient(90deg, #00f5ff, #9d4edd)', border: 'none' }}>
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Genre Buttons + Back to Popular */}
        <div className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 style={{ color: '#00f5ff' }}>Browse by Genre</h5>
            {(selectedGenre || movies.length > 0) && (
              <button className="btn btn-outline-light btn-sm" onClick={resetToPopular}>
                ← Back to Popular Movies
              </button>
            )}
          </div>
          <div className="d-flex flex-wrap gap-2">
            {genres.map(genre => (
              <button
                key={genre.id}
                onClick={() => fetchGenreMovies(genre.id)}
                className={`btn ${selectedGenre === genre.id ? 'btn-primary' : 'btn-outline-light'}`}
                style={{ borderRadius: '30px' }}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-danger text-center">{error}</div>}

        {/* This Week's Popular Movies */}
        {boxOffice.length > 0 && !selectedGenre && movies.length === 0 && genreMovies.length === 0 && (
          <>
            <h3 className="mb-4" style={{ color: '#00f5ff' }}>This Week's Popular Movies</h3>
            <div className="row g-4 mb-5">
              {boxOffice.map((movie) => (
                <div key={movie.id} className="col-md-4 col-lg-2" onClick={() => openModal(movie)} style={{ cursor: 'pointer' }}>
                  <div className="card h-100 bg-dark border-0 shadow" style={{ transition: 'all 0.3s' }}>
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      className="card-img-top"
                      alt={movie.title}
                      style={{ height: '280px', objectFit: 'cover' }}
                    />
                    <div className="card-body">
                      <h6 className="card-title text-white">{movie.title}</h6>
                      <p className="text-muted small">
                        ⭐ {movie.vote_average?.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Genre Results */}
        {selectedGenre && genreMovies.length > 0 && (
          <>
            <h3 className="mb-4" style={{ color: '#00f5ff' }}>
              {genres.find(g => g.id === selectedGenre)?.name} Movies
            </h3>
            <div className="row g-4 mb-5">
              {genreMovies.map((movie) => (
                <div key={movie.id} className="col-md-3" onClick={() => openModal(movie)} style={{ cursor: 'pointer' }}>
                  <div className="card h-100 bg-dark border-0 shadow">
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      className="card-img-top"
                      alt={movie.title}
                      style={{ height: '250px', objectFit: 'cover' }}
                    />
                    <div className="card-body">
                      <h6 className="card-title text-white">{movie.title}</h6>
                      <p className="text-muted small">
                        {movie.release_date?.slice(0,4)} • ⭐ {movie.vote_average?.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Search Results */}
        {movies.length > 0 && (
          <>
            <h3 className="mb-4" style={{ color: '#00f5ff' }}>Search Results</h3>
            <div className="row g-4">
              {movies.map((movie) => (
                <div key={movie.id} className="col-md-3" onClick={() => openModal(movie)} style={{ cursor: 'pointer' }}>
                  <div className="card h-100 bg-dark border-0 shadow">
                    <img
                      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                      className="card-img-top"
                      alt={movie.title}
                      style={{ height: '250px', objectFit: 'cover' }}
                    />
                    <div className="card-body">
                      <h6 className="card-title text-white">{movie.title}</h6>
                      <p className="text-muted small">
                        {movie.release_date?.slice(0,4)} • ⭐ {movie.vote_average?.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {loading && <p className="text-center mt-4">Loading...</p>}
      </div>

      {/* Movie Detail Modal */}
      {selectedMovie && (
        <div className="modal show d-block" tabIndex={-1} style={{ background: 'rgba(0,0,0,0.9)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content bg-dark text-light" style={{ border: '1px solid #00f5ff' }}>
              <div className="modal-header border-0">
                <h5 className="modal-title">{selectedMovie.title}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-5">
                    <img
                      src={`https://image.tmdb.org/t/p/w500${selectedMovie.poster_path}`}
                      alt={selectedMovie.title}
                      className="img-fluid rounded"
                    />
                  </div>
                  <div className="col-md-7">
                    <p><strong>Release Date:</strong> {selectedMovie.release_date}</p>
                    <p><strong>Rating:</strong> ⭐ {selectedMovie.vote_average?.toFixed(1)} / 10</p>
                    <p><strong>Overview:</strong></p>
                    <p>{selectedMovie.overview || "No overview available."}</p>

                    {/* Where to Watch Section */}
                    <div className="mt-4 pt-3 border-top border-secondary">
                      <h6 style={{ color: '#00f5ff' }}>Where to Watch (US)</h6>
                      
                      {providersLoading ? (
                        <p className="text-muted">Loading streaming options...</p>
                      ) : watchProviders ? (
                        <>
                          {watchProviders.flatrate && watchProviders.flatrate.length > 0 && (
                            <div className="mb-2">
                              <strong>▶ Stream on:</strong> {watchProviders.flatrate.map((p: any) => p.provider_name).join(', ')}
                            </div>
                          )}
                          {watchProviders.rent && watchProviders.rent.length > 0 && (
                            <div className="mb-2">
                              <strong>📼 Rent from:</strong> {watchProviders.rent.map((p: any) => p.provider_name).join(', ')}
                            </div>
                          )}
                          {watchProviders.buy && watchProviders.buy.length > 0 && (
                            <div>
                              <strong>💿 Buy from:</strong> {watchProviders.buy.map((p: any) => p.provider_name).join(', ')}
                            </div>
                          )}
                          {!watchProviders.flatrate && !watchProviders.rent && !watchProviders.buy && (
                            <p className="text-muted">No streaming, rental, or purchase options currently available in the US.</p>
                          )}
                        </>
                      ) : (
                        <p className="text-muted">No streaming information available for this movie at the moment.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-secondary" onClick={closeModal}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;