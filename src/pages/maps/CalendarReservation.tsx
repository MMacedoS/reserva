import { Badge } from "@/components/ui/badge";

type Props = {
  daysInMonth: Date[];
  apartment: string;
};

export default function CalendarReservation({ daysInMonth, apartment }: Props) {
  const reservations = [
    {
      client: "Laura",
      start: new Date("2025-10-15"),
      end: new Date("2025-10-20"),
      apartment: "04",
    },
    {
      client: "Diego",
      start: new Date("2025-09-01"),
      end: new Date("2025-10-31"),
      apartment: "01",
    },
    {
      client: "Mauric",
      start: new Date("2025-10-24"),
      end: new Date("2025-10-25"),
      apartment: "08",
    },
    {
      client: "Mauric",
      start: new Date("2025-10-01"),
      end: new Date("2025-10-06"),
      apartment: "03",
    },
    {
      client: "Mauricio",
      start: new Date("2025-10-06"),
      end: new Date("2025-10-07"),
      apartment: "03",
    },
  ];

  return (
    <div className="relative">
      {/* Grade de dias */}
      <div className="flex">
        {daysInMonth.map((day, index) => {
          const isToday = day.toDateString() === new Date().toDateString();
          const dayOfWeek = day.getDay();
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
          return (
            <div
              key={index}
              className={`relative min-w-[55px] h-16 border text-center text-xs flex items-center justify-center font-semibold ${
                isToday ? "bg-blue-100" : isWeekend ? "bg-red-100" : "bg-white"
              }`}
            ></div>
          );
        })}
      </div>
      {reservations
        .filter((r) => r.apartment === apartment)
        .map((r, i, filtered) => {
          const stackedIndex = filtered.filter(
            (res, j) =>
              j < i &&
              res.apartment === r.apartment &&
              res.start.getTime() === r.start.getTime() &&
              res.end.getTime() === r.end.getTime()
          ).length;

          const monthStart = daysInMonth[0];
          const monthEnd = daysInMonth[daysInMonth.length - 1];
          const startIndex =
            r.start < monthStart
              ? 0
              : daysInMonth.findIndex(
                  (d) => d.toDateString() === r.start.toDateString()
                );

          const endIndex =
            r.end > monthEnd
              ? daysInMonth.length - 1
              : daysInMonth.findIndex(
                  (d) => d.toDateString() === r.end.toDateString()
                );

          if (startIndex === -1 || endIndex === -1) return null;

          const dayWidth = 55;
          const badgeHeight = 24;
          const left = startIndex * dayWidth + dayWidth;
          const width = (endIndex - startIndex + 1) * dayWidth;
          const topOffset = 30 + stackedIndex * (badgeHeight + 4);

          return r.apartment === apartment ? (
            <p key={i} className="block">
              <Badge
                className="absolute top-1/2 -translate-y-1/2 text-[11px] border-2 border-indigo-950 flex items-center justify-center bg-green-600 text-white shadow-md rounded-md z-30"
                style={{
                  left: `${left}px`,
                  width: `${width}px`,
                  height: `${badgeHeight}px`,
                  top: `${topOffset}px`,
                }}
              >
                {r.client}
              </Badge>
            </p>
          ) : (
            <></>
          );
        })}
    </div>
  );
}
