import { useSpacePermissions } from "../../../../hooks/spaces/use-space-permissions";
import { CollectionHeader } from "../../../../components/collection-header/collection-header";
import type { BoxSort } from "../../../../services/boxes";

interface BoxesHeaderProps {
  roomName: string;
  onNewBoxClick: () => void;
  search: string;
  sort: BoxSort;
  onSearchChange: (value: string) => void;
  onSortChange: (value: BoxSort) => void;
}

export function BoxesHeader({ roomName, onNewBoxClick, search, sort, onSearchChange, onSortChange }: Readonly<BoxesHeaderProps>) {
  const { canEdit } = useSpacePermissions();
  return (
    <CollectionHeader
      title="Caixas"
      description={`Ambiente: ${roomName}. Organize seus itens em caixas e encontre tudo mais facilmente.`}
      actionLabel={canEdit ? "Nova caixa" : undefined}
      onActionClick={onNewBoxClick}
      searchLabel="Buscar caixas"
      searchValue={search}
      searchMaxLength={100}
      onSearchChange={onSearchChange}
      sortValue={sort}
      onSortChange={onSortChange}
      showViewToggle={false}
    />
  );
}
