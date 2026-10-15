"use client";

import { useEffect } from "react";
import { useBirthdays } from "@/modules/members/hooks/useMembersQueries";
import confetti from "canvas-confetti";
import { useTranslation } from "@/context/i18n-context";
import type { ApiResource } from "@/types/Api";
import type { MemberBirthdayAttributes } from "@/modules/members/types";
import UserAvatar from "@/components/user-avatar";
import Link from "next/link";

export default function TodaysBirthdays() {
  const { t } = useTranslation();
  const { data, isLoading, isError, error, isFetching } = useBirthdays();

  const showConfetti = () => {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
    const randomInRange = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    const interval = window.setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        return clearInterval(interval);
      }
      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  useEffect(() => {
    if (data?.data?.some((item) => item.attributes.is_today)) {
      showConfetti();
    }
  }, [data]);

  if (!data?.data?.length) {
    return <></>;
  }

  const todayMembers =
    data?.data?.filter((item) => item.attributes.is_today) ?? [];
  const upcomingMembers =
    data?.data?.filter((item) => !item.attributes.is_today) ?? [];

  const renderMember = (item: ApiResource<MemberBirthdayAttributes>) => (
    <li key={item.id} className="px-4 py-3 hover:bg-muted/60">
      <Link href={`/members/${item.id}`} className="flex items-center gap-3">
        <UserAvatar
          name={`${item.attributes.first_name} ${item.attributes.last_name}`}
          color={item.attributes.color}
        />

        <div className="flex-1">
          <p className="font-medium leading-tight">
            {item.attributes.full_name}
          </p>
          <p className="text-xs text-muted-foreground">
            {item.attributes.years_old} {t("dashboard.birthdays.years")} ·{" "}
            {item.attributes.birthday_diff}
          </p>
        </div>
      </Link>
    </li>
  );

  return (
    <div className="relative rounded-xl shadow-xs p-px">
      <div className="absolute inset-0 rounded-xl bg-size-[400%_400%] bg-linear-to-r from-green-400 via-blue-500 to-purple-600 animate-gradient-border"></div>

      <div className="relative p-6 bg-background rounded-xl h-full w-full ">
        <h2 className="text-2xl font-bold tracking-tight mb-5">
          {t("dashboard.birthdays.title")}
        </h2>

        {isLoading || isFetching ? (
          <div className="text-sm text-muted-foreground">
            {t("dashboard.birthdays.loading")}
          </div>
        ) : isError ? (
          <div className="text-sm text-red-600">
            {error?.message || t("dashboard.birthdays.error")}
          </div>
        ) : (
          <div className="space-y-4">
            {todayMembers.length > 0 && (
              <div className="border rounded-lg">
                <div className="px-4 py-3 bg-muted/40 border-b rounded-t-lg">
                  <h3 className="font-semibold text-sm">
                    {t("dashboard.birthdays.today")}
                  </h3>
                </div>
                <ul className="divide-y">{todayMembers.map(renderMember)}</ul>
              </div>
            )}

            {upcomingMembers.length > 0 && (
              <div className="border rounded-lg">
                <div className="px-4 py-3 bg-muted/40 border-b rounded-t-lg">
                  <h3 className="font-semibold text-sm">
                    {t("dashboard.birthdays.upcoming")}
                  </h3>
                </div>
                <ul className="divide-y">
                  {upcomingMembers.map(renderMember)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
