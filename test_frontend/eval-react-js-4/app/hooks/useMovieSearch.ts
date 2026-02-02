import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const OMDB_ENDPOINT = "http://www.omdbapi.com/?apikey=80953e3";

export interface MovieSummary {
  imdbID: string;
  title: string;
  year: string;
  type: string;
  poster: string;
}

interface OmdbMovie {
  imdbID: string;
  Title: string;
  Year: string;
  Type: string;
  Poster: string;
}

interface OmdbResponse {
  Search?: OmdbMovie[];
  totalResults?: string;
  Error?: string;
  Response: "True" | "False";
}

const toMovieSummary = (movie: OmdbMovie): MovieSummary => ({
  imdbID: movie.imdbID,
  title: movie.Title,
  year: movie.Year,
  type: movie.Type,
  poster: movie.Poster,
});

export interface MovieSearchResult {
  movies: MovieSummary[];
  totalResults: number;
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  goToPage(page: number): void;
  goToNextPage(): void;
  goToPreviousPage(): void;
  refetch(): void;
}

/**
 * Fetches movies from the OMDb API with pagination support
 */
export function useMovieSearch(title: string, initialPage: number = 1): MovieSearchResult {
  const [movies, setMovies] = useState<MovieSummary[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(initialPage);
  
  const latestTitle = useRef(title);
  const controllerRef = useRef<AbortController | null>(null);

  const normalizedTitle = useMemo(() => title.trim(), [title]);
  
  const totalPages = useMemo(() => {
    if (totalResults === 0) return 0;
    return Math.ceil(totalResults / 10); // OMDb returns 10 results per page
  }, [totalResults]);

  const hasNextPage = useMemo(() => currentPage < totalPages, [currentPage, totalPages]);
  const hasPreviousPage = useMemo(() => currentPage > 1, [currentPage]);

  const fetchMovies = useCallback(async (searchTitle: string, page: number = 1) => {
    controllerRef.current?.abort();

    if (!searchTitle) {
      setMovies([]);
      setTotalResults(0);
      setError(null);
      setIsLoading(false);
      setCurrentPage(1);
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const url = `${OMDB_ENDPOINT}&s=${encodeURIComponent(searchTitle)}&page=${page}`;
      
      const response = await fetch(url, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: OmdbResponse = await response.json();

      if (data.Response === "False") {
        setMovies([]);
        setTotalResults(0);
        setError(data.Error ?? "No movies found.");
        return;
      }

      setMovies((data.Search ?? []).map(toMovieSummary));
      setTotalResults(parseInt(data.totalResults || "0", 10));
      setCurrentPage(page);
    } catch (err) {
      if (controller.signal.aborted) return;

      const message = err instanceof Error ? err.message : "Unknown error occurred.";
      setError(message);
      setMovies([]);
      setTotalResults(0);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  // Effect for initial search and title changes
  useEffect(() => {
    latestTitle.current = normalizedTitle;
    if (normalizedTitle) {
      void fetchMovies(normalizedTitle, currentPage);
    } else {
      setMovies([]);
      setTotalResults(0);
      setError(null);
      setCurrentPage(1);
    }
  }, [normalizedTitle, fetchMovies]);

  // Effect for page changes (when currentPage changes independently)
  useEffect(() => {
    if (normalizedTitle && currentPage > 0 && currentPage !== 1) {
      void fetchMovies(normalizedTitle, currentPage);
    }
  }, [currentPage, normalizedTitle, fetchMovies]);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  const goToNextPage = useCallback(() => {
    if (hasNextPage) {
      setCurrentPage(prev => prev + 1);
    }
  }, [hasNextPage]);

  const goToPreviousPage = useCallback(() => {
    if (hasPreviousPage) {
      setCurrentPage(prev => prev - 1);
    }
  }, [hasPreviousPage]);

  const refetch = useCallback(() => {
    void fetchMovies(latestTitle.current, currentPage);
  }, [fetchMovies, currentPage]);

  return {
    movies,
    totalResults,
    isLoading,
    error,
    currentPage,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    goToPage,
    goToNextPage,
    goToPreviousPage,
    refetch,
  };
}