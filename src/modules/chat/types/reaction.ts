/** Una persona y su emoji en un mensaje; personal (user) o miembro. */
export interface ChatReaction {
  emoji: string;
  type: "user" | "member";
  id: number;
  name: string;
  avatar?: string | null;
  color?: string | null;
}

/** Las reacciones de un emoji, con quiénes y si una es la propia. */
export interface ChatReactionGroup {
  emoji: string;
  count: number;
  people: ChatReaction[];
  mine: boolean;
}
