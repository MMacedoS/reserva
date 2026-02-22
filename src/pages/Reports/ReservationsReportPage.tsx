import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { addDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Spinner } from "@/components/ui/spinner";
import { useReservationsByApartmentReport } from "@/http/reservations/reports/getReservationsByApartmentReport";
import { formatValueToBRL } from "@/lib/utils";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { LucideDownload } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export default function ReservationsReportPage() {
  const hoje = new Date();
  const dataInicialPadrao = addDays(hoje, -7).toISOString().split("T")[0];
  const dataFinalPadrao = hoje.toISOString().split("T")[0];
  const [checkIn, setCheckIn] = useState(dataInicialPadrao);
  const [checkOut, setCheckOut] = useState(dataFinalPadrao);
  const [situationFilter, setSituationFilter] = useState("all");

  const {
    data,
    isLoading,
    error,
  } = useReservationsByApartmentReport({
    checkIn,
    checkOut,
    enabled: !!checkIn && !!checkOut,
  });

  const reportData = data?.report ?? [];

  const allSituations = Array.from(
    new Set(
      reportData.flatMap((item) =>
        item.reservations.map((reservation) => reservation.situation)
      )
    )
  );

  const filteredReportData = reportData
    .map((item) => {
      const reservations =
        situationFilter === "all"
          ? item.reservations
          : item.reservations.filter(
              (reservation) => reservation.situation === situationFilter
            );

      return {
        ...item,
        reservations,
        total_reservations: reservations.length,
        total_reservation_value: reservations.reduce(
          (sum, reservation) => sum + reservation.reservation_value,
          0
        ),
      };
    })
    .filter((item) => item.total_reservations > 0);

  const totalReservations = filteredReportData.reduce(
    (acc, item) => acc + item.total_reservations,
    0
  );
  const totalReservationValue = filteredReportData.reduce(
    (acc, item) => acc + (item.total_reservation_value || 0),
    0
  );

  const flattenedReservations = filteredReportData.flatMap((item) =>
    item.reservations.map((reservation) => ({
      apartamento: item.apartment.name,
      codigo: reservation.code,
      situacao: reservation.situation,
      tipo: reservation.type,
      check_in: reservation.check_in,
      check_out: reservation.check_out,
      valor_diaria: reservation.amount,
      valor_reserva: reservation.reservation_value,
    }))
  );

  const formatDateTimeBR = (value: string) => {
    const normalizedValue = value.includes(" ") ? value.replace(" ", "T") : value;
    const parsedDate = new Date(normalizedValue);

    if (Number.isNaN(parsedDate.getTime())) {
      return value;
    }

    return format(parsedDate, "dd/MM/yyyy HH:mm", { locale: ptBR });
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const docWithTable = doc as jsPDF & { lastAutoTable?: { finalY: number } };
    doc.setFontSize(20);
    doc.text("Relatório de Reservas por Apartamento", 14, 22);
    doc.setFontSize(12);
    doc.text(
      `Período: ${format(new Date(checkIn), "dd/MM/yyyy", {
        locale: ptBR,
      })} - ${format(new Date(checkOut), "dd/MM/yyyy", { locale: ptBR })}`,
      14,
      35
    );

    doc.text(`Total de Reservas: ${totalReservations}`, 14, 45);
    doc.text(`Total de Apartamentos: ${filteredReportData.length}`, 14, 52);
    doc.text(
      `Situação: ${situationFilter === "all" ? "Todas" : situationFilter}`,
      14,
      59
    );
    doc.text(
      `Valor Total das Reservas: ${formatValueToBRL(totalReservationValue)}`,
      14,
      66
    );

    const tableData = filteredReportData.map((item) => [
      item.apartment.name,
      item.total_reservations,
      formatValueToBRL(item.total_reservation_value || 0),
    ]);

    autoTable(doc, {
      head: [["Apartamento", "Quantidade de Reservas", "Valor Total"]],
      body: tableData,
      startY: 74,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [59, 130, 246] },
    });

    let currentY = (docWithTable.lastAutoTable?.finalY || 74) + 10;
    const pageHeight = doc.internal.pageSize.getHeight();

    filteredReportData.forEach((item) => {
      if (currentY > pageHeight - 30) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFontSize(12);
      doc.text(
        `Apartamento ${item.apartment.name} • ${item.total_reservations} reserva(s) • ${formatValueToBRL(item.total_reservation_value || 0)}`,
        14,
        currentY
      );

      const reservationsTableData = item.reservations.map((reservation) => [
        `#${reservation.code}`,
        reservation.situation,
        formatDateTimeBR(reservation.check_in),
        formatDateTimeBR(reservation.check_out),
        formatValueToBRL(reservation.reservation_value),
      ]);

      autoTable(doc, {
        head: [["Código", "Situação", "Check-in", "Check-out", "Valor"]],
        body: reservationsTableData,
        startY: currentY + 4,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [30, 64, 175] },
      });

      currentY = (docWithTable.lastAutoTable?.finalY || currentY + 4) + 8;
    });

    doc.save(`relatorio-reservas-${format(new Date(), "ddMMyyyy-HHmm")}.pdf`);
    alert("PDF gerado com sucesso!");
  };

  const generateExcel = () => {
    const wb = XLSX.utils.book_new();

    const resumo = [
      [
        "Período",
        `${format(new Date(checkIn), "dd/MM/yyyy")} - ${format(
          new Date(checkOut),
          "dd/MM/yyyy"
        )}`,
      ],
      ["Total de Apartamentos", filteredReportData.length],
      ["Total de Reservas", totalReservations],
      ["Valor Total das Reservas", totalReservationValue],
      [
        "Situação",
        situationFilter === "all" ? "Todas" : situationFilter,
      ],
    ];
    const wsResumo = XLSX.utils.aoa_to_sheet(resumo);
    XLSX.utils.book_append_sheet(wb, wsResumo, "Resumo");

    const wsApartamentos = XLSX.utils.json_to_sheet(
      filteredReportData.map((item) => ({
        apartamento: item.apartment.name,
        total_reservations: item.total_reservations,
        total_reservation_value: item.total_reservation_value,
      }))
    );
    XLSX.utils.book_append_sheet(wb, wsApartamentos, "Por apartamento");

    if (flattenedReservations.length > 0) {
      const wsReservas = XLSX.utils.json_to_sheet(flattenedReservations);
      XLSX.utils.book_append_sheet(wb, wsReservas, "Reservas");
    }

    XLSX.writeFile(
      wb,
      `relatorio-reservas-${format(new Date(), "ddMMyyyy-HHmm")}.xlsx`
    );
    alert("Excel gerado com sucesso!");
  };

  const chartData = [...filteredReportData]
    .sort((a, b) =>
      a.apartment.name.localeCompare(b.apartment.name, "pt-BR", {
        numeric: true,
        sensitivity: "base",
      })
    )
    .map((item) => ({
      apartment: item.apartment.name,
      count: item.total_reservations,
    }));

  return (
    <Sidebar>
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Relatórios de Reservas</h1>
        </div>

        {filteredReportData.length > 0 ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Filtros</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="checkIn">Check-in</Label>
                    <Input
                      id="checkIn"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="checkOut">Check-out</Label>
                    <Input
                      id="checkOut"
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Situação</Label>
                    <Select
                      value={situationFilter}
                      onValueChange={setSituationFilter}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Todas as situações" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas</SelectItem>
                        {allSituations.map((situation) => (
                          <SelectItem key={situation} value={situation}>
                            {situation}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end gap-2">
                    <Button onClick={generatePDF} variant="outline">
                      <LucideDownload className="w-4 h-4 mr-2" /> PDF
                    </Button>
                    <Button onClick={generateExcel} variant="outline">
                      <LucideDownload className="w-4 h-4 mr-2" /> Excel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {isLoading && (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            )}

            {error && (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-red-600">Erro ao carregar relatórios.</p>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-gray-600">Total de Reservas</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {totalReservations}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-gray-600">Apartamentos no Período</p>
                  <p className="text-2xl font-bold">{filteredReportData.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-gray-600">Valor Total das Reservas</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatValueToBRL(totalReservationValue)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Reservas por Apartamento</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}} className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="apartment" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="count" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Detalhamento</CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="multiple" className="w-full">
                    {filteredReportData.map((item) => (
                      <AccordionItem key={item.apartment.id} value={item.apartment.id}>
                        <AccordionTrigger className="px-2">
                          <div className="flex w-full items-center justify-between pr-2">
                            <span className="font-medium">Apto {item.apartment.name}</span>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">
                                {item.total_reservations} reserva(s)
                              </p>
                              <p className="text-sm font-semibold text-green-600">
                                {formatValueToBRL(item.total_reservation_value || 0)}
                              </p>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 px-2">
                            {item.reservations.map((reservation) => (
                              <div
                                key={reservation.id}
                                className="grid grid-cols-1 md:grid-cols-5 gap-2 border rounded-md p-3"
                              >
                                <div>
                                  <p className="text-xs text-gray-500">Código</p>
                                  <p className="font-medium">#{reservation.code}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">Situação</p>
                                  <p className="font-medium">{reservation.situation}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">Check-in</p>
                                  <p className="font-medium">{formatDateTimeBR(reservation.check_in)}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">Check-out</p>
                                  <p className="font-medium">{formatDateTimeBR(reservation.check_out)}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">Valor</p>
                                  <p className="font-semibold text-green-600">
                                    {formatValueToBRL(reservation.reservation_value)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Filtros</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="checkIn">Check-in</Label>
                    <Input
                      id="checkIn"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="checkOut">Check-out</Label>
                    <Input
                      id="checkOut"
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Situação</Label>
                    <Select
                      value={situationFilter}
                      onValueChange={setSituationFilter}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Todas as situações" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas</SelectItem>
                        {allSituations.map((situation) => (
                          <SelectItem key={situation} value={situation}>
                            {situation}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {isLoading && (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            )}

            {!isLoading && !error && (
              <div className="text-center">
                <p className="text-sm text-gray-600">Nenhum dado disponível</p>
              </div>
            )}

            {error && (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-red-600">Erro ao carregar relatórios.</p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </Sidebar>
  );
}
