import { useSpacePermissions } from "../../../../hooks/spaces/use-space-permissions";
import { Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import type { ListRoomsRequest } from "../../../../services/rooms";
import { NewRoomModal } from "./new-room/new-room-modal";
import { RoomsGrid } from "./rooms-grid";
import { RoomsHeader } from "./rooms-header";

export function RoomsTab({ onRoomClick }: Readonly<{ onRoomClick: (roomId: number) => void }>) {
  const { canEdit } = useSpacePermissions();
  const [isNewRoomOpen, setIsNewRoomOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Required<ListRoomsRequest>>({ sort: "recent", search: "" });

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setFilters((previous) => previous.search === search.trim() ? previous : { ...previous, search: search.trim() });
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  return (
    <Stack gap="6" minW="0">
      <RoomsHeader
        onNewRoomClick={() => setIsNewRoomOpen(true)}
        search={search}
        sort={filters.sort}
        onSearchChange={setSearch}
        onSortChange={(sort) => setFilters((previous) => ({ ...previous, sort }))}
      />
      <RoomsGrid filters={filters} onNewRoomClick={() => setIsNewRoomOpen(true)} onRoomClick={onRoomClick} />
      {canEdit && <NewRoomModal open={isNewRoomOpen} onOpenChange={setIsNewRoomOpen} />}
    </Stack>
  );
}
