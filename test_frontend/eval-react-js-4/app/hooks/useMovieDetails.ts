import { useState, useEffect, useCallback, useRef } from 'react';

export interface MovieDetails {
  imdbID: string;
  title: string;
  year: string;
  rated: string;
  released: string;
  runtime: string;
  genre: string;
  director: string;
  writer: string;
  actors: string;
  plot: string;
  language: string;
  country: string;
  awards: string;
  poster: string;
  ratings: {
    Source: string;
    Value: string;
  }[];
  metascore: string;
  imdbRating: string;
  imdbVotes: string;
  type: string;
  dvd: string;
  boxOffice: string;
  production: string;
  website: string;
}

interface OmdbResponse {
  imdbID: string;
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: {
    Source: string;
    Value: string;
  }[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: "True" | "False";
  Error?: string;
}

const OMDB_ENDPOINT = "http://www.omdbapi.com/?apikey=80953e3&i=";

const toMovieDetails = (data: OmdbResponse): MovieDetails => ({
  imdbID: data.imdbID,
  title: data.Title,
  year: data.Year,
  rated: data.Rated,
  released: data.Released,
  runtime: data.Runtime,
  genre: data.Genre,
  director: data.Director,
  writer: data.Writer,
  actors: data.Actors,
  plot: data.Plot,
  language: data.Language,
  country: data.Country,
  awards: data.Awards,
  poster: data.Poster,
  ratings: data.Ratings || [],
  metascore: data.Metascore,
  imdbRating: data.imdbRating,
  imdbVotes: data.imdbVotes,
  type: data.Type,
  dvd: data.DVD,
  boxOffice: data.BoxOffice,
  production: data.Production,
  website: data.Website,
});

export interface MovieDetailsResult {
  movie: MovieDetails | null;
  isLoading: boolean;
  error: string | null;
  refetch(): void;
}

/**
 * Fetches detailed movie information from OMDb API by imdbID
 */
export function useMovieDetails(imdbID: string | null): MovieDetailsResult {
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const fetchMovieDetails = useCallback(async (id: string) => {
    controllerRef.current?.abort();

    if (!id) {
      setMovie(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${OMDB_ENDPOINT}${encodeURIComponent(id)}`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: OmdbResponse = await response.json();

      if (data.Response === "False") {
        setMovie(null);
        setError(data.Error ?? "Movie not found.");
        return;
      }

      setMovie(toMovieDetails(data));
    } catch (err) {
      if (controller.signal.aborted) return;

      const message = err instanceof Error ? err.message : "Unknown error occurred.";
      setError(message);
      setMovie(null);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (imdbID) {
      void fetchMovieDetails(imdbID);
    } else {
      setMovie(null);
      setError(null);
    }

    return () => controllerRef.current?.abort();
  }, [imdbID, fetchMovieDetails]);

  const refetch = useCallback(() => {
    if (imdbID) {
      void fetchMovieDetails(imdbID);
    }
  }, [imdbID, fetchMovieDetails]);

  return {
    movie,
    isLoading,
    error,
    refetch,
  };
}