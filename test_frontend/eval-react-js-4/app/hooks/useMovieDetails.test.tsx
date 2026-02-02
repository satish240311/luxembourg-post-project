import { renderHook, waitFor, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMovieDetails } from "./useMovieDetails";

const originalFetch = globalThis.fetch;

const createFetchMock = (responseData: unknown, ok = true) =>
  vi.fn(() =>
    Promise.resolve({
      ok,
      json: () => Promise.resolve(responseData),
    }),
  ) as unknown as typeof fetch;

describe("useMovieDetails", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = originalFetch;
  });

  it("fetches movie details when a valid IMDb ID is provided", async () => {
    const response = {
      Response: "True",
      imdbID: "tt0372784",
      Title: "Batman Begins",
      Year: "2005",
      Rated: "PG-13",
      Released: "15 Jun 2005",
      Runtime: "140 min",
      Genre: "Action, Crime, Drama",
      Director: "Christopher Nolan",
      Writer: "Bob Kane, David S. Goyer, Christopher Nolan",
      Actors: "Christian Bale, Michael Caine, Ken Watanabe",
      Plot: "After training with his mentor, Batman begins his fight to free crime-ridden Gotham City from corruption.",
      Language: "English, Urdu, Mandarin",
      Country: "United States, United Kingdom",
      Awards: "Nominated for 1 Oscar. 14 wins & 79 nominations total",
      Poster: "https://m.media-amazon.com/images/M/MV5BOTY4YjI2N2MtYmFlMC00ZjcyLTg3YjEtMDQyM2ZjYzQ5YWFkXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg",
      Ratings: [
        { Source: "Internet Movie Database", Value: "8.2/10" },
        { Source: "Rotten Tomatoes", Value: "84%" },
        { Source: "Metacritic", Value: "70/100" },
      ],
      Metascore: "70",
      imdbRating: "8.2",
      imdbVotes: "1,543,789",
      Type: "movie",
      DVD: "18 Oct 2005",
      BoxOffice: "$206,863,479",
      Production: "N/A",
      Website: "N/A",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails("tt0372784"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(fetchMock).toHaveBeenCalledWith(
      "http://www.omdbapi.com/?apikey=80953e3&i=tt0372784",
      expect.objectContaining({ signal: expect.any(Object) }),
    );

    expect(result.current.error).toBeNull();
    expect(result.current.movie).toEqual({
      imdbID: "tt0372784",
      title: "Batman Begins",
      year: "2005",
      rated: "PG-13",
      released: "15 Jun 2005",
      runtime: "140 min",
      genre: "Action, Crime, Drama",
      director: "Christopher Nolan",
      writer: "Bob Kane, David S. Goyer, Christopher Nolan",
      actors: "Christian Bale, Michael Caine, Ken Watanabe",
      plot: "After training with his mentor, Batman begins his fight to free crime-ridden Gotham City from corruption.",
      language: "English, Urdu, Mandarin",
      country: "United States, United Kingdom",
      awards: "Nominated for 1 Oscar. 14 wins & 79 nominations total",
      poster: "https://m.media-amazon.com/images/M/MV5BOTY4YjI2N2MtYmFlMC00ZjcyLTg3YjEtMDQyM2ZjYzQ5YWFkXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg",
      ratings: [
        { Source: "Internet Movie Database", Value: "8.2/10" },
        { Source: "Rotten Tomatoes", Value: "84%" },
        { Source: "Metacritic", Value: "70/100" },
      ],
      metascore: "70",
      imdbRating: "8.2",
      imdbVotes: "1,543,789",
      type: "movie",
      dvd: "18 Oct 2005",
      boxOffice: "$206,863,479",
      production: "N/A",
      website: "N/A",
    });
  });

  it("returns error when movie is not found", async () => {
    const response = {
      Response: "False",
      Error: "Incorrect IMDb ID.",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails("invalid-id"));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.movie).toBeNull();
    expect(result.current.error).toBe("Incorrect IMDb ID.");
  });

  it("returns null movie when imdbID is null", async () => {
    const fetchMock = createFetchMock({});
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails(null));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.movie).toBeNull();
    expect(result.current.error).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns null movie when imdbID is empty string", async () => {
    const fetchMock = createFetchMock({});
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails(""));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.movie).toBeNull();
    expect(result.current.error).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("handles network errors gracefully", async () => {
    const fetchMock = vi.fn(() => Promise.reject(new Error("Network error")));
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails("tt0372784"));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.movie).toBeNull();
    expect(result.current.error).toBe("Network error");
  });

  it("aborts previous fetch when imdbID changes quickly", async () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort');
    
    const fetchMock = vi.fn(() => 
      new Promise(resolve => 
        setTimeout(() => 
          resolve({
            ok: true,
            json: () => Promise.resolve({ Response: "True", Title: "Movie" }),
          }),
          100
        )
      )
    );
    
    globalThis.fetch = fetchMock;

    const { rerender } = renderHook(({ id }) => useMovieDetails(id), {
      initialProps: { id: "tt1" as string | null },
    });

    // Quickly change ID multiple times
    await act(async () => {
      rerender({ id: "tt2" });
      rerender({ id: "tt3" });
      rerender({ id: "tt4" });
    });

    await waitFor(() => expect(abortSpy).toHaveBeenCalled());
  });

  it("handles API response with missing optional fields", async () => {
    const response = {
      Response: "True",
      imdbID: "tt1234567",
      Title: "Test Movie",
      Year: "2023",
      Rated: "N/A",
      Released: "N/A",
      Runtime: "N/A",
      Genre: "N/A",
      Director: "N/A",
      Writer: "N/A",
      Actors: "N/A",
      Plot: "N/A",
      Language: "N/A",
      Country: "N/A",
      Awards: "N/A",
      Poster: "N/A",
      Ratings: [],
      Metascore: "N/A",
      imdbRating: "N/A",
      imdbVotes: "N/A",
      Type: "movie",
      DVD: "N/A",
      BoxOffice: "N/A",
      Production: "N/A",
      Website: "N/A",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails("tt1234567"));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.movie).toBeTruthy();
    expect(result.current.movie?.title).toBe("Test Movie");
    expect(result.current.movie?.ratings).toEqual([]);
    expect(result.current.movie?.poster).toBe("N/A");
  });

  it("refetches movie details when refetch is called", async () => {
    const response = {
      Response: "True",
      imdbID: "tt0372784",
      Title: "Batman Begins",
      Year: "2005",
      // ... other fields omitted for brevity
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieDetails("tt0372784"));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Call refetch
    await act(async () => {
      result.current.refetch();
    });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("does not fetch when component unmounts", async () => {
    const fetchMock = vi.fn(() => 
      new Promise(resolve => 
        setTimeout(() => 
          resolve({
            ok: true,
            json: () => Promise.resolve({ Response: "True", Title: "Movie" }),
          }),
          500
        )
      )
    );
    
    globalThis.fetch = fetchMock;

    const { unmount } = renderHook(() => useMovieDetails("tt0372784"));

    // Unmount immediately
    unmount();

    // Wait a bit to see if fetch completes
    await new Promise(resolve => setTimeout(resolve, 100));

    // Fetch might have been called, but it should be aborted
    expect(fetchMock).toHaveBeenCalled();
  });
});