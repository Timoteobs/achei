import { useSpacePermissions } from "../../../../hooks/spaces/use-space-permissions";
import { CollectionHeader } from "../../../../components/collection-header/collection-header";
import type { RoomSort } from "../../../../services/rooms";

interface RoomsHeaderProps {
  onNewRoomClick: () => void;
  search: string;
  sort: RoomSort;
  onSearchChange: (value: string) => void;
  onSortChange: (value: RoomSort) => void;
}

export function RoomsHeader({ onNewRoomClick, search, sort, onSearchChange, onSortChange }: Readonly<RoomsHeaderProps>) {
  const { canEdit } = useSpacePermissions();
  return (
    <CollectionHeader
      title="Ambientes"
      description="Organize sua casa por ambientes e encontre seus itens mais facilmente."
      actionLabel={canEdit ? "Novo ambiente" : undefined}
      onActionClick={onNewRoomClick}
      searchLabel="Buscar ambientes"
      searchValue={search}
      searchMaxLength={100}
      onSearchChange={onSearchChange}
      sortValue={sort}
      onSortChange={onSortChange}
      showViewToggle={false}
    />
  );
}
