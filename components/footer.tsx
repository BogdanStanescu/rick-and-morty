"use client";

import { Link } from "@chakra-ui/next-js";
import { Box, Flex, Text } from "@chakra-ui/react";

const PORTFOLIO_URL = "https://bogdanstanescu.com";

export default function Footer() {
  return (
    <Box
      width="100%"
      as="footer"
      position="fixed"
      bottom="0"
      bg="gray.800"
      boxShadow="0 -2px 10px rgba(0,0,0,0.1)"
    >
      <Flex height="60px" justify="center" alignItems="center" px={4}>
        <Text fontWeight="medium" fontSize="large" color="white">
          Crafted with{" "}
          <span role="img" aria-label="love">
            ❤️
          </span>{" "}
          by{" "}
          <Link
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener"
            textDecoration="underline"
            color="blue.300"
          >
            Bogdan Stanescu
          </Link>
        </Text>
      </Flex>
    </Box>
  );
}
