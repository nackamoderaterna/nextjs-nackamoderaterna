import type { Role } from "@/lib/types/shared";
import { positionTitles, type PoliticianWithNamnd } from "../politicians";

interface MapRolesArgs {
  politician: Pick<
    PoliticianWithNamnd,
    "kommunalrad" | "partyBoard" | "kommunfullmaktige" | "namndPositions"
  >;
}

export function mapPoliticianRoles({ politician }: MapRolesArgs): Role[] {
  const roles: Role[] = [];

  if (politician.kommunalrad?.active) {
    roles.push({
      title: "Kommunalråd",
      description:
        politician.kommunalrad.role === "president"
          ? "Kommunstyrelsens ordförande"
          : "",
    });
  }

  if (politician.partyBoard?.active) {
    roles.push({
      title: "Föreningsstyrelsen",
      description:
        politician.partyBoard.title ||
        (politician.partyBoard.isLeader ? "Ordförande" : "Ledamot"),
    });
  }

  if (politician.kommunfullmaktige?.active) {
    const desc =
      politician.kommunfullmaktige.title ||
      positionTitles[
        politician.kommunfullmaktige.role as keyof typeof positionTitles
      ];
    roles.push({
      title: "Kommunfullmäktige",
      description: desc,
    });
  }

  if (politician.namndPositions?.length) {
    politician.namndPositions.forEach((pos) => {
      if (!pos.namnd?.title) return;
      roles.push({
        title: pos.namnd.title,
        description: pos.title || "Ledamot",
      });
    });
  }

  return roles;
}
