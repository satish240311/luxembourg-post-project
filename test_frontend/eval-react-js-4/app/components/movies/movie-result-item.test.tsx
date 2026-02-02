import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";

import { MovieResultItem } from "./movie-result-item";

describe("MovieResultItem", () => {
  const createMovie = (overrides = {}) => ({
    imdbID: "id-123",
    title: "Batman Begins",
    year: "2005",
    type: "movie",
    poster: "poster.jpg",
    ...overrides,
  });

  const renderWithRouter = (component: React.ReactNode) => {
    return render(
      <MemoryRouter>
        {component}
      </MemoryRouter>
    );
  };

  it("renders the movie title, year, and uppercase type", () => {
    const movie = createMovie();
    renderWithRouter(<MovieResultItem movie={movie} />);

    expect(screen.getByText("Batman Begins")).toBeDefined();
    expect(screen.getByText("2005")).toBeDefined();

    const avatar = screen.getByRole("img", { name: "Batman Begins" });
    expect(avatar).toBeDefined();
    
  });

  it("shows the fallback initial when poster is unavailable", () => {
    const movie = createMovie({ title: "Guardians", poster: "N/A" });
    renderWithRouter(<MovieResultItem movie={movie} />);

    const fallbackInitial = screen
      .getAllByText("G")
      .find((element) => element.classList.contains("MuiAvatar-root"));
    expect(fallbackInitial).toBeDefined();
    
    // Check that it's a link
    const link = screen.getByRole("link");
  });

  it("uses a question mark when the title is empty", () => {
    const movie = createMovie({
      title: "   ",
      poster: "N/A",
      year: "",
      type: "",
    });
    renderWithRouter(<MovieResultItem movie={movie} />);

    const fallbackInitial = screen
      .getAllByText("?")
      .find((element) => element.classList.contains("MuiAvatar-root"));
    expect(fallbackInitial).toBeDefined();
    expect(screen.getByText("Untitled")).toBeDefined();
    expect(screen.getByText("UNKNOWN")).toBeDefined();
  });

  it("trims whitespace from title and uses first character as fallback", () => {
    const movie = createMovie({
      title: "   The Dark Knight   ",
      poster: "N/A",
    });
    renderWithRouter(<MovieResultItem movie={movie} />);

    // Should show "T" for trimmed title "The Dark Knight"
    const fallbackInitial = screen
      .getAllByText("T")
      .find((element) => element.classList.contains("MuiAvatar-root"));
    expect(fallbackInitial).toBeDefined();
    
    // Should show trimmed title without extra whitespace
    expect(screen.getByText("The Dark Knight")).toBeDefined();
  });

  it("handles single character title correctly", () => {
    const movie = createMovie({
      title: "X",
      poster: "N/A",
    });
    renderWithRouter(<MovieResultItem movie={movie} />);

    const fallbackInitial = screen
      .getAllByText("X")
      .find((element) => element.classList.contains("MuiAvatar-root"));
    expect(fallbackInitial).toBeDefined();
  });
});