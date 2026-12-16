"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/context/i18n-context";

/** Channels the daily verse uses to reach the assigned member. */
const CHANNELS = ["mail", "whatsapp", "push"] as const;

interface Props {
  value: string[];
  onChange: (channels: string[]) => void;
}

export function NotificationChannelsField({ value, onChange }: Props) {
  const { t } = useTranslation();

  const toggle = (channel: string, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...value, channel]))
      : value.filter((c) => c !== channel);
    // At least one channel stays on, as the API requires.
    if (next.length > 0) onChange(next);
  };

  return (
    <div className="md:col-span-2 flex flex-wrap items-center gap-x-6 gap-y-3">
      {CHANNELS.map((channel) => (
        <label key={channel} className="flex items-center gap-2 text-sm cursor-pointer">
          <Checkbox
            checked={value.includes(channel)}
            onCheckedChange={(c) => toggle(channel, Boolean(c))}
          />
          <span>{t(`daily_verse.settings.channel_${channel}`)}</span>
        </label>
      ))}
    </div>
  );
}
