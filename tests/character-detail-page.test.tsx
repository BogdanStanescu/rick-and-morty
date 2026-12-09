import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CharacterDetail from "@/app/characters/[id]/page";
import { GET_CHARACTER } from "@/graphql/queries/characters";
import { renderWithProviders } from "./render-with-providers";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "1" }),
}));

const characterResponse = {
  request: { query: GET_CHARACTER, variables: { id: "1" } },
  result: {
    data: {
      character: {
        __typename: "Character",
        id: "1",
        name: "Rick Sanchez",
        status: "Alive",
        species: "Human",
        type: "",
        gender: "Male",
        image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
        origin: { __typename: "Location", name: "Earth (C-137)" },
        location: {
          __typename: "Location",
          id: "3",
          name: "Citadel of Ricks",
          type: "Space station",
          dimension: "unknown",
        },
        episode: [
          {
            __typename: "Episode",
            id: "1",
            name: "Pilot",
            air_date: "December 2, 2013",
            episode: "S01E01",
          },
          {
            __typename: "Episode",
            id: "2",
            name: "Lawnmower Dog",
            air_date: "December 9, 2013",
            episode: "S01E02",
          },
        ],
      },
    },
  },
};

describe("Character detail page", () => {
  it("shows the character's details and the episodes they appear in", async () => {
    renderWithProviders(<CharacterDetail />, [characterResponse]);

    expect(
      await screen.findByRole("heading", { name: "Rick Sanchez" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Earth (C-137)")).toBeInTheDocument();
    expect(screen.getByText("Citadel of Ricks")).toBeInTheDocument();
    expect(screen.getByText("Pilot")).toBeInTheDocument();
    expect(screen.getByText("S01E02")).toBeInTheDocument();
  });

  it("shows an error message when the request fails", async () => {
    renderWithProviders(<CharacterDetail />, [
      {
        request: { query: GET_CHARACTER, variables: { id: "1" } },
        error: new Error("The API is unreachable"),
      },
    ]);

    expect(
      await screen.findByText("Something went wrong..."),
    ).toBeInTheDocument();
  });
});
