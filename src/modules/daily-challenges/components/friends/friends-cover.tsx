import { FriendChallengeCover } from "../../types";

/** Colors of the covers members pick; the app paints the same ones. */
const COVERS: Record<FriendChallengeCover, string> = {
  flame: "#1f4d2b",
  star: "#1d3f73",
  bible: "#7a3b0c",
  crown: "#4b2a7a",
  mountain: "#0f5560",
  leaf: "#3d3d3d",
};

/** Small 3:2 swatch of a challenge's cover. */
export function FriendsCover({ cover }: { cover: FriendChallengeCover }) {
  return <span className="h-[30px] w-11 shrink-0 rounded-md" style={{ backgroundColor: COVERS[cover] ?? COVERS.star }} aria-hidden />;
}
