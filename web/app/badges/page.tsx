"use client";

import { useMemo, useState } from "react";
import { useScores } from "@/lib/useScores";
import { monthlyBadges } from "@/lib/badges";
import { todayStr } from "@/lib/rules";
import { EVENT, EVENT_ONLY } from "@/lib/event";
import LoadingSpinner from "@/components/LoadingSpinner";
import BadgesView from "@/components/BadgesView";

export default function BadgesPage() {
  const { entries, loading, error } = useScores();
  const today = todayStr();
  // Event-only build opens on the event's month instead of the current one
  const [monthOffset, setMonthOffset] = useState(() =>
    EVENT_ONLY
      ? Number(EVENT.start.slice(0, 4)) * 12 + Number(EVENT.start.slice(5, 7)) -
          (Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)))
      : 0
  );
  const base = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1 + monthOffset, 1);
  const year = base.getFullYear();
  const month = base.getMonth() + 1;
  const monthLabel = base.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  const badges = useMemo(() => monthlyBadges(entries, year, month), [entries, year, month]);

  if (loading) return <LoadingSpinner label="Loading badges" />;
  if (error) return <p className="text-center text-sm text-down">Couldn’t load data: {error}</p>;

  return (
    <BadgesView
      title="🏅 Monthly Badges"
      badges={badges}
      monthLabel={monthLabel}
      monthOffset={monthOffset}
      onPrev={() => setMonthOffset((o) => o - 1)}
      onNext={() => setMonthOffset((o) => Math.min(0, o + 1))}
      emptyLabel={`No badges earned in ${monthLabel} — no scores logged.`}
    />
  );
}
