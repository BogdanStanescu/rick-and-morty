import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Characters from "@/app/characters/page";
import { GET_CHARACTERS } from "@/graphql/queries/characters";
import { renderWithProviders } from "./render-with-providers";

const buildCharacter = (id: string, name: string) => ({
  __typename: "Character",
  id,
  name,
  status: "Alive",
  species: "Human",
  image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
});

const buildCharactersResponse = (
  page: number,
  characters: ReturnType<typeof buildCharacter>[],
) => ({
  request: { query: GET_CHARACTERS, variables: { page } },
  result: {
    data: {
      characters: {
        __typename: "Characters",
        info: {
          __typename: "Info",
          count: 3,
          pages: 2,
          next: page === 1 ? 2 : null,
          prev: page === 1 ? null : 1,
        },
        results: characters,
      },
    },
  },
});

const firstPage = buildCharactersResponse(1, [
  buildCharacter("1", "Rick Sanchez"),
  buildCharacter("2", "Morty Smith"),
]);

const secondPage = buildCharactersResponse(2, [
  buildCharacter("3", "Summer Smith"),
]);

describe("Characters page", () => {
  it("lists the characters and links each one to its detail page", async () => {
    renderWithProviders(<Characters />, [firstPage]);

    expect(
      await screen.findByRole("heading", { name: "Rick Sanchez" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Morty Smith" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Rick Sanchez/ })).toHaveAttribute(
      "href",
      "/characters/1",
    );
  });

  it("loads the next page when Next is clicked", async () => {
    const user = userEvent.setup();

    renderWithProviders(<Characters />, [firstPage, secondPage]);

    await user.click(await screen.findByRole("button", { name: "Next" }));

    expect(
      await screen.findByRole("heading", { name: "Summer Smith" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Rick Sanchez" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("shows an error message when the request fails", async () => {
    renderWithProviders(<Characters />, [
      {
        request: { query: GET_CHARACTERS, variables: { page: 1 } },
        error: new Error("The API is unreachable"),
      },
    ]);

    expect(
      await screen.findByText("Something went wrong..."),
    ).toBeInTheDocument();
  });
});
