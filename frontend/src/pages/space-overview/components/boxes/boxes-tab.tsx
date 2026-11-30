import { useSpacePermissions } from "../../../../hooks/spaces/use-space-permissions";
import { Stack, useTabsContext } from "@chakra-ui/react";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../../../../components/button/button";
import type { ListBoxesRequest } from "../../../../services/boxes";
import type { RoomResponse } from "../../../../services/rooms";
import { NewBoxModal } from "./new-box/new-box-modal";
import { BoxesGrid } from "./boxes-grid";
import { BoxesHeader } from "./boxes-header";

export function BoxesTab({ room, onBoxClick }: Readonly<{ room: RoomResponse; onBoxClick: (boxId: number) => void }>) {
  const { canEdit } = useSpacePermissions();
  const [isNewBoxOpen, setIsNewBoxOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Required<ListBoxesRequest>>({ sort: "recent", search: "" });
  const tabs = useTabsContext();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setFilters((previous) => previous.search === search.trim() ? previous : { ...previous, search: search.trim() });
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  return (
    <Stack gap="6" minW="0">
      <Button type="button" variant="link" alignSelf="start" gap="2" onClick={() => tabs.setValue("rooms")}>
        <ArrowLeft size={16} aria-hidden="true" />
        Voltar para Ambientes
      </Button>
      <BoxesHeader
        roomName={room.name}
        onNewBoxClick={() => setIsNewBoxOpen(true)}
        search={search}
        sort={filters.sort}
        onSearchChange={setSearch}
        onSortChange={(sort) => setFilters((previous) => ({ ...previous, sort }))}
      />
      <BoxesGrid onBoxClick={onBoxClick} roomId={room.id} filters={filters} onNewBoxClick={() => setIsNewBoxOpen(true)} />
      {canEdit && isNewBoxOpen && <NewBoxModal open initialRoomId={room.id} onOpenChange={setIsNewBoxOpen} onRoomsClick={() => tabs.setValue("rooms")} />}
    </Stack>
  );
}
