import { createFileRoute } from "@tanstack/react-router";
import { SpaceOverviewPage } from "../pages/space-overview/space-overview-page";

const spaceTabs = ["overview", "rooms", "boxes", "items"] as const;

export interface SpaceOverviewSearch {
  tab?: (typeof spaceTabs)[number];
  roomId?: number;
  boxId?: number;
}

function parseId(value: unknown) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

export const Route = createFileRoute("/_app/espacos/$spaceId/")({
  validateSearch: (search: Record<string, unknown>): SpaceOverviewSearch => {
    const tab = spaceTabs.find((value) => value === search.tab);
    const roomId = parseId(search.roomId);
    const boxId = roomId ? parseId(search.boxId) : undefined;
    return {
      ...(tab && { tab }),
      ...(roomId && { roomId }),
      ...(boxId && { boxId }),
    };
  },
  component: SpaceOverviewPage,
});
