import { ChatAvatar } from "./chat-avatar";
import type { ChannelPerson } from "../types/channel";

interface Props {
  title: string;
  people: ChannelPerson[];
  empty?: string;
  note?: string;
}

export function ChannelPeopleSection({ title, people, empty, note }: Props) {
  return (
    <section>
      <h4 className="text-[13px] font-semibold text-muted-foreground">
        {title} <span className="font-normal">{people.length}</span>
      </h4>
      {people.length === 0 && empty ? <p className="mt-2 text-sm text-muted-foreground">{empty}</p> : null}
      <ul className="mt-1">
        {people.map((person) => (
          <li key={`${person.type}:${person.id}`} className="flex items-center gap-3 py-1.5">
            <ChatAvatar name={person.name} avatarUrl={person.avatar} color={person.color} />
            <span className="min-w-0 truncate text-sm">{person.name}</span>
          </li>
        ))}
      </ul>
      {note ? <p className="mt-2 text-xs text-muted-foreground">{note}</p> : null}
    </section>
  );
}
