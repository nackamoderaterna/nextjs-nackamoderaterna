import { eventDocument } from "./event";
import { eventType } from "./eventType";
import { geographicalArea } from "./geographicalArea";
import { listingPage } from "./listingPage";
import { namnd } from "./namnd";
import { namndPosition } from "./namndPosition";
import { news } from "./news";
import { protectedNewsContent } from "./protectedNewsContent";
import { articleSeries } from "./articleSeries";
import { page } from "./page";
import { politicalArea } from "./politicalArea";
import { politicalIssue } from "./politicalIssue";
import { politician } from "./politician";
import globalSettings from "./singletons/globalSettings";
import navigationHeader from "./singletons/navigationHeader";
import navigationFooter from "./singletons/navigationFooter";
export const documents = [
  news,
  protectedNewsContent,
  articleSeries,
  page,
  eventDocument,
  eventType,
  namnd,
  politician,
  namndPosition,
  politicalArea,
  politicalIssue,
  geographicalArea,
  navigationHeader,
   listingPage,
  navigationFooter,
  globalSettings,
];
