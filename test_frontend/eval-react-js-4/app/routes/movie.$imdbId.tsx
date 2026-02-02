import type { Route } from "./+types/movie.$imdbId";
import { useParams } from "react-router";
import { 
  Container, 
  Paper, 
  Typography, 
  Box, 
  Stack, 
  Chip, 
  Divider, 
  Alert,
  CircularProgress,
  Button
} from "@mui/material";
import { Link } from "react-router";

import { useMovieDetails } from "../hooks/useMovieDetails";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Movie Details" },
    {
      name: "description",
      content: "Detailed information about a movie",
    },
  ];
}

export default function MovieDetailRoute() {
  const { imdbId } = useParams<{ imdbId: string }>();
  const { movie, isLoading, error } = useMovieDetails(imdbId);

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error || !movie) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || "Movie not found"}
        </Alert>
        <Button component={Link} to="/" variant="outlined">
          ← Back to Search
        </Button>
      </Container>
    );
  }

  const genres = movie.genre.split(",").map(g => g.trim());

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Button 
        component={Link} 
        to="/" 
        variant="outlined"
        sx={{ mb: 4 }}
      >
        ← Back to Search
      </Button>

      <Paper elevation={3} sx={{ p: { xs: 3, md: 4 } }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
          {/* Poster */}
          <Box sx={{ flexShrink: 0 }}>
            <Box
              component="img"
              src={movie.poster !== "N/A" ? movie.poster : "https://via.placeholder.com/300x450?text=No+Poster"}
              alt={movie.title}
              sx={{
                width: 300,
                height: 450,
                maxWidth: '100%',
                objectFit: "cover",
                borderRadius: 2,
                boxShadow: 3,
              }}
            />
          </Box>

          {/* Details */}
          <Box sx={{ flex: 1 }}>
            <Stack spacing={3}>
              {/* Title and Year */}
              <Box>
                <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
                  {movie.title}
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  {movie.year} • {movie.rated} • {movie.runtime}
                </Typography>
              </Box>

              {/* Genres */}
              <Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {genres.map((genre) => (
                    <Chip 
                      key={genre} 
                      label={genre} 
                      size="small" 
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Box>

              <Divider />

              {/* Plot */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Plot
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {movie.plot}
                </Typography>
              </Box>

              {/* Cast and Crew */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={4}>
                <Box flex={1}>
                  <Typography variant="h6" gutterBottom fontWeight={600}>
                    Director
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {movie.director}
                  </Typography>
                </Box>
                <Box flex={1}>
                  <Typography variant="h6" gutterBottom fontWeight={600}>
                    Main Actors
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {movie.actors}
                  </Typography>
                </Box>
              </Stack>

              <Divider />

              {/* Ratings */}
              {movie.ratings.length > 0 && (
                <Box>
                  <Typography variant="h6" gutterBottom fontWeight={600}>
                    Ratings
                  </Typography>
                  <Stack spacing={2}>
                    {movie.ratings.map((rating, index) => (
                      <Box key={index}>
                        <Typography variant="subtitle2" fontWeight={500}>
                          {rating.Source}
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                          {rating.Value}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Additional Info */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Additional Information
                </Typography>
                <Stack direction="row" spacing={4} flexWrap="wrap">
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Language
                    </Typography>
                    <Typography variant="body1">{movie.language}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Country
                    </Typography>
                    <Typography variant="body1">{movie.country}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Awards
                    </Typography>
                    <Typography variant="body1">{movie.awards}</Typography>
                  </Box>
                  {movie.imdbRating !== "N/A" && (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary">
                        IMDB Rating
                      </Typography>
                      <Typography variant="body1">{movie.imdbRating}/10</Typography>
                    </Box>
                  )}
                </Stack>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Paper>
    </Container>
  );
}