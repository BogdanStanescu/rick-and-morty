import { MockedProvider, MockedResponse } from "@apollo/client/testing";
import { ChakraProvider } from "@chakra-ui/react";
import { render } from "@testing-library/react";
import { ReactElement } from "react";

export const renderWithProviders = (
  element: ReactElement,
  mocks: MockedResponse[] = [],
) =>
  render(
    <MockedProvider mocks={mocks}>
      <ChakraProvider>{element}</ChakraProvider>
    </MockedProvider>,
  );
