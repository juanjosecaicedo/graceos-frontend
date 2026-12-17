export interface ChannelPerson {
  type: "user" | "member";
  id: number;
  name: string;
  avatar?: string | null;
  color?: string | null;
}

export interface ChannelPeople {
  leaders: ChannelPerson[];
  members: ChannelPerson[];
  readers: ChannelPerson[];
  can_manage: boolean;
}
