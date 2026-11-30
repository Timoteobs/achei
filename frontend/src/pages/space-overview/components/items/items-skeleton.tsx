import { Box, Flex, Skeleton, Stack, VisuallyHidden } from "@chakra-ui/react";
import { DataTable } from "../../../../components/data-table/data-table";
import type { DataTableColumn } from "../../../../components/data-table/data-table";

const rows = Array.from({ length: 5 }, (_, index) => index);

const columns: DataTableColumn<number>[] = [
  {
    id: "item",
    header: "Item",
    isPrimary: true,
    cell: () => (
      <Flex align="center" gap="3" minW="0">
        <Skeleton boxSize="11" flexShrink="0" borderRadius="sm" />
        <Stack gap="2" flex="1" minW="0">
          <Skeleton h="4" w="60%" borderRadius="sm" />
          <Skeleton h="3" w="40%" borderRadius="sm" />
        </Stack>
      </Flex>
    ),
  },
  { id: "quantity", header: "Quantidade", cell: () => <Skeleton h="4" w="20" borderRadius="sm" /> },
  { id: "createdAt", header: "Data de adição", cell: () => <Skeleton h="4" w="24" borderRadius="sm" /> },
  { id: "notes", header: "Observações", hideBelow: "lg", cell: () => <Skeleton h="4" w="32" borderRadius="sm" /> },
];

export function ItemsSkeleton() {
  return (
    <Box role="status" minW="0">
      <VisuallyHidden>Carregando itens...</VisuallyHidden>
      <Box aria-hidden="true">
        <DataTable data={rows} columns={columns} getRowId={String} />
      </Box>
    </Box>
  );
}
