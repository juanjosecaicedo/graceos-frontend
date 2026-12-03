import { eventsAgendaGroup, worshipGroup } from "./groups/events";
import { financesGroup } from "./groups/finances";
import { churchNetworkGroup, communicationGroup } from "./groups/organization";
import { communityGroup, discipleshipGroup, pastoralCareGroup } from "./groups/pastoral";
import { membershipGroup, staffGroup } from "./groups/people";
import { administrationGroup, toolsGroup } from "./groups/system";
import { mainSection } from "./sections/main";
import { platformSection } from "./sections/platform";
import type { NavSection } from "./types";

export * from "./types";

export const navigationItems: NavSection[] = [
  mainSection,
  platformSection,
  {
    title: "sidebar.system_management",
    items: [
      membershipGroup,
      staffGroup,
      eventsAgendaGroup,
      worshipGroup,
      pastoralCareGroup,
      communityGroup,
      discipleshipGroup,
      churchNetworkGroup,
      communicationGroup,
      financesGroup,
      toolsGroup,
      administrationGroup,
    ],
  },
];
