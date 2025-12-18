import { Sidebar } from "@/components/layout/Sidebar";
import { getApartments } from "@/http/apartments/getApartments";
import type { Apartment } from "@/http/types/apartments/Apartment";
import { useMemo, useState } from "react";
import CalendarReservation from "./CalendarReservation";

const MapTest = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  // const [currentView, setCurrentView] = useState<View>("month");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const daysInMonth = useMemo(() => {
    const days: Date[] = [];
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);

    for (let day = startDate; day <= endDate; day.setDate(day.getDate() + 1)) {
      days.push(new Date(day));
    }

    return days;
  }, [year, month]);

  const { data: apartmentsData } = getApartments(1, 100);
  const apartments: Apartment[] = apartmentsData?.data || [];

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  return (
    <Sidebar>
      <div className="p-4">
        <div className="w-full">
          <div className="bg-white">
            <div className="flex items-center justify-contents">
              <button
                onClick={handlePrevMonth}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <span className="text-gray-500 text-lg">‹</span>
              </button>
              <span className="text-lg font-medium text-gray-700 min-w-[200px] text-center">
                {new Date(year, month)
                  .toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })
                  .replace(/^\w/, (c) => c.toUpperCase())}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <span className="text-gray-500 text-lg">›</span>
              </button>
            </div>
            <div className="mt-4 w-full">
              <div className="border w-full rounded-lg p-4 min-h-[400px] overflow-auto">
                <div className="w-full top-0 bg-white border-b-2 border-green-300 z-20">
                  <div className="flex">
                    {/* Espaço para coluna dos apartamentos */}
                    <div className="border-r border-gray-300 bg-gray-100 p-2 min-w-[125px]">
                      <div className="text-xs font-semibold text-gray-700 text-center">
                        Apt / Mês
                      </div>
                    </div>
                    {daysInMonth.map((day, index) => {
                      const isToday =
                        day.toDateString() === new Date().toDateString();
                      const dayOfWeek = day.getDay();
                      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Domingo ou Sábado
                      return (
                        <div
                          key={index}
                          className={`min-w-[55px] border text-center p-2 text-xs border-b-2 border-gray-300 z-20 font-semibold text-gray-700 ${
                            isToday
                              ? "bg-blue-100"
                              : isWeekend
                              ? "bg-red-100"
                              : ""
                          }`}
                        >
                          <p className="text-xs font-medium text-gray-600">
                            {day
                              .toLocaleDateString("pt-BR", {
                                weekday: "short",
                              })
                              .toUpperCase()}
                          </p>
                          <p
                            className={`text-sm font-bold ${
                              isToday ? "text-blue-600" : "text-gray-800"
                            }`}
                          >
                            {day.getDate()}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-1">
                    {apartments
                      .map((apartment) => (
                        <div
                          className="flex border-b border-gray-200 hover:bg-gray-50"
                          key={apartment.id}
                        >
                          <div className="min-w-[125px] p-3 border-r border-gray-200 bg-gray-50 flex flex-col justify-center">
                            <div className="text-center">
                              <div className="font-bold text-sm text-gray-800">
                                {apartment.name}
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                {apartment.category}
                              </div>
                            </div>
                          </div>
                          <CalendarReservation
                            daysInMonth={daysInMonth}
                            apartment={apartment.name}
                          />
                        </div>
                      ))
                      .sort((a) => (a.key === "0" ? -1 : 1))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Sidebar>
  );
};

export default MapTest;
