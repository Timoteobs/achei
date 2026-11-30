import { useSpacePermissions } from "../../../../hooks/spaces/use-space-permissions";
import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { useParams } from "@tanstack/react-router";
import { isAxiosError } from "axios";
import { useState } from "react";
import { AddCard } from "../../../../components/add-card/add-card";
import { BoxCard } from "../../../../components/box-card/box-card";
import { Button } from "../../../../components/button/button";
import { EmptyState } from "../../../../components/empty-state/empty-state";
import { useBoxesQuery } from "../../../../hooks/boxes/use-boxes-query";
import type { BoxResponse, ListBoxesRequest } from "../../../../services/boxes";
import { BoxesSkeleton } from "./boxes-skeleton";
import { DeleteBoxModal } from "./delete-box/delete-box-modal";
import { NewBoxModal } from "./new-box/new-box-modal";

export function BoxesGrid({ roomId, filters, onNewBoxClick, onBoxClick }: Readonly<{ roomId: number; filters: ListBoxesRequest; onNewBoxClick: () => void; onBoxClick: (boxId: number) => void }>) {
  const { spaceId } = useParams({ from: "/_app/espacos/$spaceId/" });
  const { canEdit } = useSpacePermissions(spaceId);
  const boxesQuery = useBoxesQuery(spaceId, filters);
  const [boxToDelete, setBoxToDelete] = useState<BoxResponse | null>(null);
  const [boxToEdit, setBoxToEdit] = useState<BoxResponse | null>(null);
  const boxes = boxesQuery.data?.filter((box) => box.roomId === roomId) ?? [];
  const notFound = isAxiosError(boxesQuery.error) && boxesQuery.error.response?.status === 404;

  return (
    <Box aria-busy={boxesQuery.isFetching}>
      {boxesQuery.isPending && <BoxesSkeleton />}
      {boxesQuery.isError && (
        <Flex align="center" gap="3" wrap="wrap" py="4">
          <Text role="alert" color="fg.muted" fontSize="sm">
            {notFound ? "Espaço não encontrado ou sem permissão de acesso." : "Não foi possível carregar as caixas."}
          </Text>
          <Button type="button" variant="outline" h="10" px="4" loading={boxesQuery.isFetching} onClick={() => { void boxesQuery.refetch(); }}>Tentar novamente</Button>
        </Flex>
      )}
      {boxesQuery.isSuccess && boxes.length === 0 && filters.search && (
        <EmptyState title="Nenhuma caixa encontrada" description="Tente buscar por outro nome." />
      )}
      {boxesQuery.isSuccess && boxes.length === 0 && !filters.search && (
        <EmptyState action={canEdit ? { label: "Nova caixa", onClick: onNewBoxClick } : undefined} />
      )}
      {boxes.length > 0 && (
        <Grid
          as="ul"
          aria-label="Lista de caixas"
          templateColumns={{ base: "minmax(0, 1fr)", sm: "repeat(auto-fill, minmax(220px, 1fr))" }}
          gap="5"
          listStyleType="none"
          m="0"
          p="0"
        >
          {boxes.map((box) => (
            <Box as="li" key={box.id} minW="0">
              <BoxCard
                name={box.name}
                roomName={box.roomName}
                itemsCount={box.itemsCount}
                onOpen={() => onBoxClick(box.id)}
                onDelete={canEdit ? () => setBoxToDelete(box) : undefined}
                onEdit={canEdit ? () => setBoxToEdit(box) : undefined}
              />
            </Box>
          ))}
          {canEdit && <Box as="li" minW="0" minH="228px">
            <AddCard label="Nova caixa" size="lg" onClick={onNewBoxClick} />
          </Box>}
        </Grid>
      )}
      <DeleteBoxModal spaceId={spaceId} box={boxToDelete} onClose={() => setBoxToDelete(null)} />
      {canEdit && boxToEdit && (
        <NewBoxModal
          key={boxToEdit.id}
          open
          box={boxToEdit}
          initialRoomId={roomId}
          onOpenChange={(open) => {
            if (!open) setBoxToEdit(null);
          }}
        />
      )}
    </Box>
  );
}
