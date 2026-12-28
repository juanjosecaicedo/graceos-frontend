/** Quien votó por una opción: siempre se ve, como en WhatsApp. */
export interface ChatPollVote {
  type: "user" | "member";
  id: number;
  name: string;
  avatar: string | null;
  color: string | null;
  voted_at: string | null;
}

export interface ChatPollOption {
  id: number;
  text: string;
  votes: ChatPollVote[];
}

export interface ChatPoll {
  id: number;
  question: string;
  allows_multiple: boolean;
  options: ChatPollOption[];
}

/** Un mensaje fijado arriba del chat. */
export interface ChatPin {
  id: number;
  type: string;
  body: string | null;
  sender_name: string | null;
  pinned_until: string | null;
}

export interface ChatPinsResponse {
  pinned: ChatPin[];
  can_pin: boolean;
}

export type PinDuration = "24h" | "7d" | "30d";
