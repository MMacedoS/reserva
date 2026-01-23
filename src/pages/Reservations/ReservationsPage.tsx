import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { addDays } from "date-fns";
import {
  Loader2,
  LucideCheckCircle,
  LucideFileText,
  LucideListFilter,
  LucidePencil,
  LucidePlus,
  LucideTrash2,
} from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { formatDateWithTime, formatValueToBRL } from "@/lib/utils";
import { useGetReservations } from "@/http/reservations/getReservations";
import type { Reservation } from "@/http/types/reservations/Reservation";
import { MenuButtons } from "@/shared/components/MenuButtons";
import { ReservationFormDialog } from "./Form/ReservationFormDialog";
import { useDeleteReservation } from "@/http/reservations/deleteReservation";
import { useConfirmReservation } from "@/http/reservations/confirmReservation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RESERVATION_SITUATIONS,
  RESERVATION_TYPES,
} from "@/constants/reservations";
import { Accordion } from "@radix-ui/react-accordion";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ReservationReport } from "@/shared/components";
import { useIsMobile } from "@/hooks/useIsMobile";
import HoverCardToReserva from "@/shared/components/HoverCardToReserva";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function ReservationsPage() {
  const navigate = useNavigate();
  const { mutateAsync: deleteReservation } = useDeleteReservation();
  const { mutateAsync: confirmReservation } = useConfirmReservation();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Reservation | null>(null);
  const [openTicket, setOpenTicket] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [reservationToConfirm, setReservationToConfirm] =
    useState<Reservation | null>(null);
  const isMobile = useIsMobile();

  const handleConfirmReservation = async () => {
    if (!reservationToConfirm) return;
    await confirmReservation(reservationToConfirm.id);
    setConfirmDialogOpen(false);
    setReservationToConfirm(null);
    navigate("/reservations/confirmations");
  };

  const columns: ColumnDef<Reservation>[] = useMemo(
    () => [
      { accessorKey: "code", header: "Código" },
      {
        accessorKey: "customer",
        header: "Hospede",
        cell: ({ row }) => <span>{row.original.customer?.name}</span>,
      },
      {
        accessorKey: "apartment",
        header: "Apto.",
        cell: ({ row }) => <span>{row.original.apartment?.name}</span>,
      },
      {
        accessorKey: "checkin",
        header: "Check-in",
        cell: ({ row }) => (
          <span>{formatDateWithTime(row.getValue("checkin"))}</span>
        ),
      },
      {
        accessorKey: "checkout",
        header: "Check-out",
        cell: ({ row }) => (
          <span>{formatDateWithTime(row.getValue("checkout"))}</span>
        ),
      },
      {
        accessorKey: "amount",
        header: "Valor",
        cell: ({ row }) => {
          const v = row.getValue("amount") as number | undefined;
          return <span>{v ? formatValueToBRL(v) : "-"}</span>;
        },
      },
      {
        accessorKey: "situation",
        header: "Situação",
        cell: ({ row }) => {
          const s = row.getValue("situation") as string;
          return <span>{s}</span>;
        },
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => {
          const r = row.original as Reservation;
          const actions = [
            {
              label: (
                <span className="flex items-center gap-2">
                  <LucidePencil className="w-4 h-4" /> Editar
                </span>
              ),
              onClick: () => {
                setEditing(r);
                setFormOpen(true);
              },
            },
            ...(r.situation === "Reservada"
              ? [
                  {
                    label: (
                      <span className="flex items-center gap-2">
                        <LucideCheckCircle className="w-4 h-4 text-green-600" />
                        Confirmar
                      </span>
                    ),
                    onClick: async () => {
                      await confirmReservation(r.id);
                      navigate("/reservations/confirmations");
                    },
                  },
                ]
              : []),
            {
              label: (
                <span className="flex items-center gap-2">
                  <LucideFileText className="w-4 h-4 text-blue-600" />
                  Comprovante
                </span>
              ),
              onClick: () => {
                setEditing(r);
                setOpenTicket(true);
              },
            },
            {
              label: (
                <span className="flex items-center gap-2">
                  <LucideTrash2 className="w-4 h-4 text-red-600" /> Excluir
                </span>
              ),
              onClick: async () => {
                await deleteReservation(r.id);
              },
            },
          ];
          return <MenuButtons actions={actions} />;
        },
      },
    ],
    [deleteReservation, confirmReservation, navigate],
  );

  const columnsMobile: ColumnDef<Reservation>[] = useMemo(
    () => [
      {
        accessorKey: "customer",
        header: "Hospede",
        cell: ({ row }) => (
          <HoverCardToReserva
            title={row.original.customer?.name || ""}
            type="reservation"
            reservation={row.original}
          />
        ),
      },
      {
        id: "actions",
        header: "Ações",
        cell: ({ row }) => {
          const r = row.original as Reservation;
          const actions = [
            {
              label: (
                <span className="flex items-center gap-2">
                  <LucidePencil className="w-4 h-4" /> Editar
                </span>
              ),
              onClick: () => {
                setEditing(r);
                setFormOpen(true);
              },
            },
            ...(r.situation === "Reservada"
              ? [
                  {
                    label: (
                      <span className="flex items-center gap-2">
                        <LucideCheckCircle className="w-4 h-4 text-green-600" />
                        Confirmar
                      </span>
                    ),
                    onClick: async () => {
                      await confirmReservation(r.id);
                      navigate("/reservations/confirmations");
                    },
                  },
                ]
              : []),
            {
              label: (
                <span className="flex items-center gap-2">
                  <LucideFileText className="w-4 h-4 text-blue-600" />
                  Comprovante
                </span>
              ),
              onClick: () => {
                setEditing(r);
                setOpenTicket(true);
              },
            },
            {
              label: (
                <span className="flex items-center gap-2">
                  <LucideTrash2 className="w-4 h-4 text-red-600" /> Excluir
                </span>
              ),
              onClick: async () => {
                await deleteReservation(r.id);
              },
            },
          ];
          return <MenuButtons actions={actions} />;
        },
      },
    ],
    [deleteReservation, confirmReservation, navigate],
  );

  const hoje = new Date();
  const dataInicialPadrao = addDays(hoje, -5).toISOString().split("T")[0];
  const dataFinalPadrao = addDays(hoje, 7).toISOString().split("T")[0];

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState(dataInicialPadrao);
  const [endDate, setEndDate] = useState(dataFinalPadrao);
  const [situation, setSituation] = useState("");
  const [type, setType] = useState("");

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  useEffect(() => {
    if (debouncedSearchQuery !== searchQuery) setPage(1);
  }, [debouncedSearchQuery, searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [startDate, endDate, situation, type]);

  const { data, isLoading } = useGetReservations({
    page,
    limit: 10,
    search: debouncedSearchQuery,
    startDate,
    endDate,
    situation,
    type,
  });

  const clearFilters = () => {
    setSearchQuery("");
    setStartDate(dataInicialPadrao);
    setEndDate(dataFinalPadrao);
    setPage(1);
    setSituation("");
    setType("");
  };

  const hasActiveFilters =
    !!searchQuery ||
    !!situation ||
    !!type ||
    startDate !== dataInicialPadrao ||
    endDate !== dataFinalPadrao;

  return (
    <Sidebar>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="mt-1">Reservas</CardTitle>
          <CardAction>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <LucidePlus className="w-4 h-4" />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="h-full">
          <Accordion type="single" collapsible className="w-full mb-4">
            <AccordionItem value="item-1" className="w-full">
              <AccordionTrigger>
                <div className="flex justify-between w-full">
                  <span className="flex items-center gap-2">
                    Filtros <LucideListFilter className="h-4 w-4" />
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="filter mb-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    <div className="lg:col-span-2 xl:col-span-1">
                      <Label className="text-sm">Buscar:</Label>
                      <Input
                        type="text"
                        placeholder="Buscar por cliente, código..."
                        className="mt-1"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="min-w-[150px]">
                      <Label className="text-sm">Data inicial:</Label>
                      <Input
                        type="date"
                        className="mt-1"
                        value={startDate}
                        max={endDate || new Date().toISOString().split("T")[0]}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>
                    <div className="min-w-[150px]">
                      <Label className="text-sm">Data final:</Label>
                      <Input
                        type="date"
                        className="mt-1"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                    <div className="w-full">
                      <Label className="text-sm">Situação:</Label>
                      <Select
                        value={situation}
                        onValueChange={(value) => setSituation(value)}
                      >
                        <SelectTrigger className="mt-1 w-full">
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent className="w-full">
                          {RESERVATION_SITUATIONS.map((situation) => (
                            <SelectItem
                              key={situation.value}
                              value={situation.value}
                            >
                              {situation.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-full">
                      <Label className="text-sm">Tipo:</Label>
                      <Select
                        value={type}
                        onValueChange={(value) => setType(value)}
                      >
                        <SelectTrigger className="mt-1 w-full">
                          <SelectValue placeholder="Todos os tipos" />
                        </SelectTrigger>
                        <SelectContent className="w-full">
                          {RESERVATION_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="flex items-center gap-2"
                    title="Limpar filtros"
                  >
                    <LucideTrash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Limpar</span>
                  </Button>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Card className="mt-4">
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="flex justify-center">
                  <Loader2 />
                </div>
              ) : (
                <DataTable
                  columns={isMobile ? columnsMobile : columns}
                  data={data?.data || []}
                  pagination={
                    data?.pagination && {
                      current_page: data.pagination.current_page,
                      last_page: data.pagination.last_page,
                      total: data.pagination.total,
                      onPageChange: setPage,
                    }
                  }
                />
              )}
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <ReservationFormDialog
        open={formOpen}
        reservation={editing}
        onClose={() => setFormOpen(false)}
      />

      <ReservationReport
        open={openTicket}
        onOpenChange={(open) => {
          setOpenTicket(open);
          if (!open) setEditing(null);
        }}
        reservation={editing}
        observation="Este é um relatório gerado automaticamente pelo sistema."
      />

      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Reserva</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja confirmar a reserva de{" "}
              <strong>{reservationToConfirm?.customer?.name}</strong> para o
              apartamento{" "}
              <strong>{reservationToConfirm?.apartment?.name}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setReservationToConfirm(null)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmReservation}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Sidebar>
  );
}
