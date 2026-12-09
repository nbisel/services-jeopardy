"use client";

import { useMemo, useState } from "react";
import { useScores } from "@/lib/useScores";
import { monthlyBadges, type Badge } from "@/lib/badges";
import { todayStr } from "@/lib/rules";
import { EVENT, EVENT_ONLY } from "@/lib/event";
import LoadingSpinner from "@/components/LoadingSpinner";
import BadgesView from "@/components/BadgesView";

/** Event-only build: no previous month to improve on, and "month" wording becomes "event". */
function asEventBadges(badges: Badge[]): Badge[] {
  return badges
    .filter((b) => b.key !== "most_improved")
    .map((b) => ({
      ...b,
      label: b.label.replace("Rough Month", "Rough Event"),
      description: b.description.replace(/the month/g, "the event"),
    }));
}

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

  const badges = useMemo(() => {
    const monthly = monthlyBadges(entries, year, month);
    return EVENT_ONLY ? asEventBadges(monthly) : monthly;
  }, [entries, year, month]);

  if (loading) return <LoadingSpinner label="Loading badges" />;
  if (error) return <p className="text-center text-sm text-down">Couldn’t load data: {error}</p>;

  return (
    <BadgesView
      title={EVENT_ONLY ? `🏅 ${EVENT.name} Badges` : "🏅 Monthly Badges"}
      badges={badges}
      monthLabel={monthLabel}
      monthOffset={monthOffset}
      onPrev={() => setMonthOffset((o) => o - 1)}
      onNext={() => setMonthOffset((o) => Math.min(0, o + 1))}
      emptyLabel={
        EVENT_ONLY
          ? "No badges yet. They'll appear once the event scores come in."
          : `No badges earned in ${monthLabel} — no scores logged.`
      }
      hideNav={EVENT_ONLY}
      notQualifiedLabel={EVENT_ONLY ? "Nobody qualified." : undefined}
    />
  );
}
