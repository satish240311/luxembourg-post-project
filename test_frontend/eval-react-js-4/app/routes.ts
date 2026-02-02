import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/search.tsx"),
  route("movie/:imdbId", "routes/movie.$imdbId.tsx"),
] satisfies RouteConfig;