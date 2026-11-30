import { Box, Flex, Grid, Skeleton, Stack, VisuallyHidden } from "@chakra-ui/react";

export function BoxesSkeleton() {
  return (
    <Box role="status" minW="0">
      <VisuallyHidden>Carregando caixas...</VisuallyHidden>
      <Grid
        aria-hidden="true"
        templateColumns={{ base: "minmax(0, 1fr)", sm: "repeat(auto-fill, minmax(220px, 1fr))" }}
        gap="5"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Flex
            key={index}
            direction="column"
            minH="228px"
            minW="0"
            p="2"
            bg="bg.surface"
            borderWidth="1px"
            borderColor="border.default"
            borderRadius="lg"
          >
            <Skeleton boxSize="16" mt="4" mx="3" mb="3" borderRadius="xl" />
            <Stack gap="3" flex="1" px="2" pb="6">
              <Skeleton h="4" w="70%" borderRadius="sm" />
              <Skeleton h="4" w="40%" borderRadius="sm" />
            </Stack>
            <Skeleton h="9" borderRadius="sm" />
          </Flex>
        ))}
      </Grid>
    </Box>
  );
}
