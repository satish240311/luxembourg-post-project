import { renderHook, waitFor, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMovieSearch } from "./useMovieSearch";

const originalFetch = globalThis.fetch;

const createFetchMock = (responseData: unknown, ok = true) =>
  vi.fn(() =>
    Promise.resolve({
      ok,
      json: () => Promise.resolve(responseData),
    }),
  ) as unknown as typeof fetch;

describe("useMovieSearch", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = originalFetch;
  });

  it("fetches movies and maps them when a title is provided", async () => {
    const response = {
      Response: "True",
      Search: [
        {
          imdbID: "tt0372784",
          Title: "Batman Begins",
          Year: "2005",
          Type: "movie",
          Poster: "poster.jpg",
        },
      ],
      totalResults: "1",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result, rerender } = renderHook(({ title }) => useMovieSearch(title), {
      initialProps: { title: "" },
    });

    await act(async () => {
      rerender({ title: "batman begins" });
    });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(fetchMock).toHaveBeenCalledWith(
      "http://www.omdbapi.com/?apikey=80953e3&s=batman%20begins&page=1",
      expect.objectContaining({ signal: expect.any(Object) }),
    );
    expect(result.current.error).toBeNull();
    expect(result.current.movies).toEqual([
      {
        imdbID: "tt0372784",
        title: "Batman Begins",
        year: "2005",
        type: "movie",
        poster: "poster.jpg",
      },
    ]);
    expect(result.current.totalResults).toBe(1);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.hasNextPage).toBe(false);
    expect(result.current.hasPreviousPage).toBe(false);
  });

  it("captures API errors when OMDb responds negatively", async () => {
    const response = {
      Response: "False",
      Error: "Movie not found!",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result, rerender } = renderHook(({ title }) => useMovieSearch(title), {
      initialProps: { title: "" },
    });

    await act(async () => {
      rerender({ title: "unknown film" });
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.movies).toEqual([]);
    expect(result.current.totalResults).toBe(0);
    expect(result.current.error).toBe("Movie not found!");
    expect(result.current.totalPages).toBe(0);
  });

  it("clears movies without issuing a fetch when the title becomes empty", async () => {
    const response = {
      Response: "True",
      Search: [
        {
          imdbID: "tt0848228",
          Title: "The Avengers",
          Year: "2012",
          Type: "movie",
          Poster: "poster.jpg",
        },
      ],
      totalResults: "1",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result, rerender } = renderHook(({ title }) => useMovieSearch(title), {
      initialProps: { title: "" },
    });

    await act(async () => {
      rerender({ title: "avengers" });
    });
    await waitFor(() => expect(result.current.movies).toHaveLength(1));

    await act(async () => {
      rerender({ title: "" });
    });
    await waitFor(() => expect(result.current.movies).toHaveLength(0));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBeNull();
    expect(result.current.totalResults).toBe(0);
    expect(result.current.currentPage).toBe(1);
  });

  it("supports pagination with multiple pages", async () => {
    const responsePage1 = {
      Response: "True",
      Search: [
        { imdbID: "1", Title: "Movie 1", Year: "2020", Type: "movie", Poster: "url1" },
        { imdbID: "2", Title: "Movie 2", Year: "2021", Type: "movie", Poster: "url2" },
        { imdbID: "3", Title: "Movie 3", Year: "2022", Type: "movie", Poster: "url3" },
        { imdbID: "4", Title: "Movie 4", Year: "2023", Type: "movie", Poster: "url4" },
        { imdbID: "5", Title: "Movie 5", Year: "2024", Type: "movie", Poster: "url5" },
        { imdbID: "6", Title: "Movie 6", Year: "2025", Type: "movie", Poster: "url6" },
        { imdbID: "7", Title: "Movie 7", Year: "2026", Type: "movie", Poster: "url7" },
        { imdbID: "8", Title: "Movie 8", Year: "2027", Type: "movie", Poster: "url8" },
        { imdbID: "9", Title: "Movie 9", Year: "2028", Type: "movie", Poster: "url9" },
        { imdbID: "10", Title: "Movie 10", Year: "2029", Type: "movie", Poster: "url10" },
      ],
      totalResults: "52",
    };

    const responsePage2 = {
      Response: "True",
      Search: [
        { imdbID: "11", Title: "Movie 11", Year: "2030", Type: "movie", Poster: "url11" },
        { imdbID: "12", Title: "Movie 12", Year: "2031", Type: "movie", Poster: "url12" },
      ],
      totalResults: "52",
    };

    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(responsePage1),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(responsePage2),
      });

    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieSearch("test movie", 1));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Check page 1 results
    expect(result.current.movies).toHaveLength(10);
    expect(result.current.totalResults).toBe(52);
    expect(result.current.totalPages).toBe(6); // 52 / 10 = 5.2, ceil = 6
    expect(result.current.currentPage).toBe(1);
    expect(result.current.hasNextPage).toBe(true);
    expect(result.current.hasPreviousPage).toBe(false);

    // Go to page 2
    await act(async () => {
      result.current.goToPage(2);
    });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.currentPage).toBe(2));

    // Check second call was for page 2
    expect(fetchMock.mock.calls[1][0]).toBe(
      "http://www.omdbapi.com/?apikey=80953e3&s=test%20movie&page=2"
    );
  });

  it("navigates between pages using next/previous methods", async () => {
    const response = {
      Response: "True",
      Search: [{ imdbID: "1", Title: "Movie 1", Year: "2020", Type: "movie", Poster: "url1" }],
      totalResults: "25",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieSearch("test", 2));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.currentPage).toBe(2);
    expect(result.current.totalPages).toBe(3); // 25 / 10 = 2.5, ceil = 3
    expect(result.current.hasPreviousPage).toBe(true);
    expect(result.current.hasNextPage).toBe(true);

    // Go to previous page
    await act(async () => {
      result.current.goToPreviousPage();
    });
    await waitFor(() => expect(result.current.currentPage).toBe(1));

    // Go to next page
    await act(async () => {
      result.current.goToNextPage();
    });
    await waitFor(() => expect(result.current.currentPage).toBe(2));

    // Try to go beyond last page (should stop at page 3)
    await act(async () => {
      result.current.goToNextPage(); // Page 3
      result.current.goToNextPage(); // Should not go beyond page 3
    });
    
    // Try to go before first page (should stop at page 1)
    await act(async () => {
      result.current.goToPreviousPage(); // Page 2
      result.current.goToPreviousPage(); // Page 1
      result.current.goToPreviousPage(); // Should not go below page 1
    });
    await waitFor(() => expect(result.current.currentPage).toBe(1));
  });

  it("handles invalid page navigation gracefully", async () => {
    const response = {
      Response: "True",
      Search: [{ imdbID: "1", Title: "Movie", Year: "2020", Type: "movie", Poster: "url" }],
      totalResults: "5",
    };

    const fetchMock = createFetchMock(response);
    globalThis.fetch = fetchMock;

    const { result } = renderHook(() => useMovieSearch("test"));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Try to go to page 0 (invalid)
    await act(async () => {
      result.current.goToPage(0);
    });
    expect(result.current.currentPage).toBe(1); // Should stay at page 1

    // Try to go to page beyond total pages
    await act(async () => {
      result.current.goToPage(100);
    });
    expect(result.current.currentPage).toBe(1); // Should stay at page 1

    // Try to go to valid page
    await act(async () => {
      result.current.goToPage(1);
    });
    expect(result.current.currentPage).toBe(1);
  });

  it("aborts previous fetch when title changes quickly", async () => {
    const abortSpy = vi.spyOn(AbortController.prototype, 'abort');
    
    const fetchMock = vi.fn(() => 
      new Promise(resolve => 
        setTimeout(() => 
          resolve({
            ok: true,
            json: () => Promise.resolve({ Response: "True", Search: [], totalResults: "0" }),
          }),
          100
        )
      )
    );
    
    globalThis.fetch = fetchMock;

    const { rerender } = renderHook(({ title }) => useMovieSearch(title), {
      initialProps: { title: "first" },
    });

    // Quickly change title multiple times
    await act(async () => {
      rerender({ title: "second" });
      rerender({ title: "third" });
      rerender({ title: "final" });
    });

    await waitFor(() => expect(abortSpy).toHaveBeenCalled());
  });

  it("handles network errors gracefully", async () => {
    const fetchMock = vi.fn(() => Promise.reject(new Error("Network error")));
    globalThis.fetch = fetchMock;

    const { result, rerender } = renderHook(({ title }) => useMovieSearch(title), {
      initialProps: { title: "" },
    });

    await act(async () => {
      rerender({ title: "test" });
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    expect(result.current.error).toBe("Network error");
    expect(result.current.movies).toEqual([]);
    expect(result.current.totalResults).toBe(0);
  });

  it("calculates pagination correctly for various total results", async () => {
    const testCases = [
      { totalResults: "0", expectedPages: 0 },
      { totalResults: "5", expectedPages: 1 },
      { totalResults: "10", expectedPages: 1 },
      { totalResults: "11", expectedPages: 2 },
      { totalResults: "20", expectedPages: 2 },
      { totalResults: "21", expectedPages: 3 },
      { totalResults: "99", expectedPages: 10 },
      { totalResults: "100", expectedPages: 10 },
    ];

    for (const testCase of testCases) {
      const response = {
        Response: "True",
        Search: [{ imdbID: "1", Title: "Movie", Year: "2020", Type: "movie", Poster: "url" }],
        totalResults: testCase.totalResults,
      };

      const fetchMock = createFetchMock(response);
      globalThis.fetch = fetchMock;

      const { result } = renderHook(() => useMovieSearch("test"));

      await waitFor(() => expect(result.current.isLoading).toBe(false));
      
      expect(result.current.totalPages).toBe(testCase.expectedPages);
      
      vi.restoreAllMocks();
    }
  });
});