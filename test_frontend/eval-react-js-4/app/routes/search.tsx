import type { Route } from "./+types/search";
import type { FormEvent } from "react";
import { useState, useCallback } from "react";

import {
  Alert,
  Box,
  Button,
  Container,
  List,
  Stack,
  TextField,
  Typography,
  Pagination,
  CircularProgress,
} from "@mui/material";

import { MovieResultItem } from "../components/movies/movie-result-item";
import { useMovieSearch } from "../hooks/useMovieSearch";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Search Movies" },
    {
      name: "description",
      content: "Search for a movie title using the Material UI form.",
    },
  ];
}

export default function SearchRoute() {
  const [query, setQuery] = useState("");
  const [lastSearch, setLastSearch] = useState("");
  const { 
    movies, 
    isLoading, 
    error, 
    totalResults,
    currentPage, 
    totalPages,
    goToPage,
  } = useMovieSearch(lastSearch);
  
  const hasResults = movies.length > 0;

  const handleSubmit = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setLastSearch("");
      return;
    }
    setLastSearch(trimmedQuery);
  }, [query]);

  const handlePageChange = useCallback((_event: React.ChangeEvent<unknown>, page: number) => {
    goToPage(page);
  }, [goToPage]);

  return (
    <Container
      maxWidth="lg"
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        py: 6,
      }}
    >
      <Stack spacing={4} sx={{ width: "100%", maxWidth: 800 }}>
        <Stack spacing={1}>
          <Typography variant="h6">Search movies</Typography>
        </Stack>
        
        <Box component="form" onSubmit={handleSubmit}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              fullWidth
              label="Movie Title"
              variant="outlined"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              disabled={isLoading}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{ minWidth: { xs: "100%", sm: 140 } }}
            >
              {isLoading ? <CircularProgress size={24} /> : "Search"}
            </Button>
          </Stack>
        </Box>
        
        <Box>
          <Stack spacing={2}>
            {lastSearch && (
              <Typography variant="h6">
                Results for "{lastSearch}"
              </Typography>
            )}
            
            {isLoading && currentPage === 1 ? (
              <Box display="flex" justifyContent="center" p={4}>
                <CircularProgress />
              </Box>
            ) : error ? (
              <Alert severity="error">{error}</Alert>
            ) : hasResults ? (
              <>
                {isLoading && (
                  <Box display="flex" justifyContent="center" p={2}>
                    <CircularProgress size={24} />
                  </Box>
                )}
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Found {totalResults} movies • Page {currentPage} of {totalPages}
                </Typography>
                
                <List disablePadding>
                  {movies.map((movie) => (
                    <MovieResultItem key={`${movie.imdbID}-${currentPage}`} movie={movie} />
                  ))}
                </List>
                
                {totalPages > 1 && (
                  <Box display="flex" justifyContent="center" mt={3} pt={2} sx={{ borderTop: 1, borderColor: 'divider' }}>
                    <Pagination
                      count={totalPages}
                      page={currentPage}
                      onChange={handlePageChange}
                      color="primary"
                      size="large"
                      disabled={isLoading}
                      showFirstButton
                      showLastButton
                      siblingCount={1}
                      boundaryCount={1}
                    />
                  </Box>
                )}
              </>
            ) : lastSearch ? (
              <Alert severity="info">No matches for "{lastSearch}". Try another title.</Alert>
            ) : (
              <Typography variant="body1" color="text.secondary">
                Results will appear here after you search for a movie.
              </Typography>
            )}
          </Stack>
        </Box>
      </Stack>
    </Container>
  );
}