import {
  LucideBadgeDollarSign,
  LucideBanknote,
  LucideBlocks,
  LucideChevronDown,
  LucideChevronRight,
  LucideHotel,
  LucideLayoutDashboard,
  LucidePersonStanding,
  LucideReceipt,
  LucideReceiptText,
  LucideSettings,
  LucideShieldCheck,
  LucideUserStar,
  LucidePackage,
  LucideDollarSign,
  LucideDoorClosed,
  LucideDoorClosedLocked,
  LucideConciergeBell,
  LucideTickets,
  LucideBarChart3,
  LucideCommand,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { PermissionGuard } from "@/components/PermissionGuard";
import { CashboxGuard } from "../CashboxGuard";

interface NavbarProps {
  sidebarToggle: boolean;
  setSidebarToggle: (value: boolean) => void;
}

export function Header({ sidebarToggle, setSidebarToggle }: NavbarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const toggleDropdown = (dropdownId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setOpenDropdown(openDropdown === dropdownId ? null : dropdownId);
  };

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  const handleLinkClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    closeDropdown();
  };

  return (
    <div
      className={`transform transition-transform duration-300 ease-in-out w-60 bg-gray-800 fixed h-full px-4 py-2 scrollbar-hide overflow-y-auto z-50 ${
        sidebarToggle ? "-translate-x-full" : "translate-x-0"
      }`}
    >
      <div className="my-2 mb-4">
        <div
          className="flex flex-col items-center text-xl text-white font-bold p-4 cursor-pointer hover:bg-gray-700 rounded transition-colors"
          onClick={() => setSidebarToggle(!sidebarToggle)}
        >
          <LucideLayoutDashboard className="w-8 h-8 mb-2" />
          <span>Sistema Reservas</span>
        </div>
        <hr className="border-gray-600" />
        <ul className="mt-3 text-white text-sm font-semibold space-y-1">
          <li className="rounded hover:bg-gray-700 transition-colors">
            <Link
              to="/dashboard"
              className="px-3 py-2 flex items-center gap-3"
              onClick={handleLinkClick}
            >
              <LucideBlocks className="w-5 h-5 flex-shrink-0" />
              <span>Dashboard</span>
            </Link>
          </li>
          <li className="rounded hover:bg-gray-700 transition-colors">
            <Link
              to="/ai-assistant"
              className="px-3 py-2 flex items-center gap-3"
              onClick={handleLinkClick}
            >
              <LucideCommand className="w-5 h-5 flex-shrink-0" />
              <span>AI Assistant</span>
            </Link>
          </li>

          <li className="rounded hover:bg-gray-700 transition-colors">
            <Link
              to="/customers"
              className="px-3 py-2 flex items-center gap-3"
              onClick={handleLinkClick}
            >
              <LucideUserStar className="w-5 h-5 flex-shrink-0" />
              <span>Hóspedes</span>
            </Link>
          </li>

          <li className="rounded hover:bg-gray-700 transition-colors">
            <Link
              to="/apartments"
              className="px-3 py-2 flex items-center gap-3"
              onClick={handleLinkClick}
            >
              <LucideDoorClosed className="w-5 h-5 flex-shrink-0" />
              <span>Apartamentos</span>
            </Link>
          </li>

          <li className="rounded hover:bg-gray-700 transition-colors">
            <Link
              to="/reservations/accommodation"
              className="px-3 py-2 flex items-center gap-3"
              onClick={handleLinkClick}
            >
              <LucideConciergeBell className="w-5 h-5 flex-shrink-0" />
              <span>Hospedagem</span>
            </Link>
          </li>

          {/* Dropdown Reservas */}
          <li className="rounded">
            <div
              onClick={(e) => toggleDropdown("reservas", e)}
              className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-gray-700 transition-colors rounded"
            >
              <div className="flex items-center gap-3">
                <LucideHotel className="w-5 h-5 flex-shrink-0" />
                <span>Reservas</span>
              </div>
              {openDropdown === "reservas" ? (
                <LucideChevronDown className="w-4 h-4 flex-shrink-0" />
              ) : (
                <LucideChevronRight className="w-4 h-4 flex-shrink-0" />
              )}
            </div>
            <ul
              className={`ml-8 mt-1 space-y-1 overflow-hidden transition-all duration-200 ${
                openDropdown === "reservas"
                  ? "max-h-48 opacity-100"
                  : "max-h-0 opacity-0"
              }`}
            >
              <li className="rounded hover:bg-gray-700 transition-colors">
                <Link
                  to="/reservations"
                  className="px-3 py-2 flex items-center gap-3 text-sm"
                  onClick={handleLinkClick}
                >
                  <LucideDoorClosedLocked className="w-4 h-4 flex-shrink-0" />
                  <span>Cadastrar</span>
                </Link>
              </li>

              <li className="rounded hover:bg-gray-700 transition-colors">
                <Link
                  to="/reservations/map"
                  className="px-3 py-2 flex items-center gap-3 text-sm"
                  onClick={handleLinkClick}
                >
                  <LucideDoorClosedLocked className="w-4 h-4 flex-shrink-0" />
                  <span>Mapa</span>
                </Link>
              </li>

              <CashboxGuard>
                <li className="rounded hover:bg-gray-700 transition-colors">
                  <Link
                    to="/reservations/confirmations"
                    className="px-3 py-2 flex items-center gap-3 text-sm"
                    onClick={handleLinkClick}
                  >
                    <LucideTickets className="w-4 h-4 flex-shrink-0" />
                    <span>Confirmações</span>
                  </Link>
                </li>
              </CashboxGuard>
            </ul>
          </li>

          <PermissionGuard requiredPermission={["products.view"]}>
            <li className="rounded hover:bg-gray-700 transition-colors">
              <Link
                to="/products"
                className="px-3 py-2 flex items-center gap-3"
                onClick={handleLinkClick}
              >
                <LucidePackage className="w-5 h-5 flex-shrink-0" />
                <span>Produtos</span>
              </Link>
            </li>
          </PermissionGuard>

          <CashboxGuard>
            <li className="rounded hover:bg-gray-700 transition-colors">
              <Link
                to="/sales"
                className="px-3 py-2 flex items-center gap-3"
                onClick={handleLinkClick}
              >
                <LucideBadgeDollarSign className="w-5 h-5 flex-shrink-0" />
                <span>Day Use</span>
              </Link>
            </li>
          </CashboxGuard>

          {/* Dropdown Relatórios */}
          <PermissionGuard
            requiredAccess={[
              "administrador",
              "gerente",
              "recepcionista",
              "financeiro",
              "recepcionista_bar",
            ]}
          >
            <li className="rounded">
              <div
                onClick={(e) => toggleDropdown("reports", e)}
                className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-gray-700 transition-colors rounded"
              >
                <div className="flex items-center gap-3">
                  <LucideReceiptText className="w-5 h-5 flex-shrink-0" />
                  <span>Relatórios</span>
                </div>
                {openDropdown === "reports" ? (
                  <LucideChevronDown className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <LucideChevronRight className="w-4 h-4 flex-shrink-0" />
                )}
              </div>
              <ul
                className={`ml-8 mt-1 space-y-1 overflow-hidden transition-all duration-200 ${
                  openDropdown === "reports"
                    ? "max-h-48 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <PermissionGuard requiredPermission={["financial.reports"]}>
                  <li className="rounded hover:bg-gray-700 transition-colors">
                    <Link
                      to="/report-transactions"
                      className="px-3 py-2 flex items-center gap-3 text-sm"
                      onClick={handleLinkClick}
                    >
                      <LucideBanknote className="w-4 h-4 flex-shrink-0" />
                      <span>Caixas</span>
                    </Link>
                  </li>
                </PermissionGuard>

                <PermissionGuard requiredPermission={["financial.reports"]}>
                  <li className="rounded hover:bg-gray-700 transition-colors">
                    <Link
                      to="/report-reservations"
                      className="px-3 py-2 flex items-center gap-3 text-sm"
                      onClick={handleLinkClick}
                    >
                      <LucideBanknote className="w-4 h-4 flex-shrink-0" />
                      <span>Reservas</span>
                    </Link>
                  </li>
                </PermissionGuard>

                <li className="rounded hover:bg-gray-700 transition-colors">
                  <Link
                    to="/reservations/consumptions-report"
                    className="px-3 py-2 flex items-center gap-3 text-sm"
                    onClick={handleLinkClick}
                  >
                    <LucideBanknote className="w-4 h-4 flex-shrink-0" />
                    <span>Consumos Por item</span>
                  </Link>
                </li>
              </ul>
            </li>

            {/* Dropdown Financeiro */}
            <PermissionGuard
              requiredPermission={[
                "cashbox.transactions",
                "cashbox.view",
                "cashbox.open",
                "cashbox.close",
              ]}
            >
              <li className="rounded">
                <div
                  onClick={(e) => toggleDropdown("finance", e)}
                  className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-gray-700 transition-colors rounded"
                >
                  <div className="flex items-center gap-3">
                    <LucideReceipt className="w-5 h-5 flex-shrink-0" />
                    <span>Financeiro</span>
                  </div>
                  {openDropdown === "finance" ? (
                    <LucideChevronDown className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <LucideChevronRight className="w-4 h-4 flex-shrink-0" />
                  )}
                </div>
                <ul
                  className={`ml-8 mt-1 space-y-1 overflow-hidden transition-all duration-200 ${
                    openDropdown === "finance"
                      ? "max-h-64 opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <PermissionGuard
                    requiredPermission={["financial.cashbox.reports"]}
                  >
                    <li className="rounded hover:bg-gray-700 transition-colors">
                      <Link
                        to="/finance"
                        className="px-3 py-2 flex items-center gap-3 text-sm"
                        onClick={handleLinkClick}
                      >
                        <LucideReceipt className="w-4 h-4 flex-shrink-0" />
                        <span>Caixas</span>
                      </Link>
                    </li>
                  </PermissionGuard>

                  <li className="rounded hover:bg-gray-700 transition-colors">
                    <Link
                      to="/finance/transactions"
                      className="px-3 py-2 flex items-center gap-3 text-sm"
                      onClick={handleLinkClick}
                    >
                      <LucideDollarSign className="w-4 h-4 flex-shrink-0" />
                      <span>Meu Histórico</span>
                    </Link>
                  </li>

                  <CashboxGuard>
                    <li className="rounded hover:bg-gray-700 transition-colors">
                      <Link
                        to="/finance/releases"
                        className="px-3 py-2 flex items-center gap-3 text-sm"
                        onClick={handleLinkClick}
                      >
                        <LucideBadgeDollarSign className="w-4 h-4 flex-shrink-0" />
                        <span>Lançamentos</span>
                      </Link>
                    </li>
                  </CashboxGuard>

                  <li className="rounded hover:bg-gray-700 transition-colors">
                    <Link
                      to="/finance/reports"
                      className="px-3 py-2 flex items-center gap-3 text-sm"
                      onClick={handleLinkClick}
                    >
                      <LucideBarChart3 className="w-4 h-4 flex-shrink-0" />
                      <span>Relatórios Financeiros</span>
                    </Link>
                  </li>
                </ul>
              </li>
            </PermissionGuard>
          </PermissionGuard>

          <PermissionGuard requiredPermission={["employees.view"]}>
            <li className="rounded hover:bg-gray-700 transition-colors">
              <Link
                to="/employees"
                className="px-3 py-2 flex items-center gap-3"
                onClick={handleLinkClick}
              >
                <LucidePersonStanding className="w-5 h-5 flex-shrink-0" />
                <span>Funcionários</span>
              </Link>
            </li>
          </PermissionGuard>

          <PermissionGuard requiredAccess={["administrador"]}>
            <li className="rounded hover:bg-gray-700 transition-colors">
              <Link
                to="/settings"
                className="px-3 py-2 flex items-center gap-3"
                onClick={handleLinkClick}
              >
                <LucideSettings className="w-5 h-5 flex-shrink-0" />
                <span>Configurações</span>
              </Link>
            </li>

            <li className="rounded hover:bg-gray-700 transition-colors">
              <Link
                to="/permissions"
                className="px-3 py-2 flex items-center gap-3"
                onClick={handleLinkClick}
              >
                <LucideShieldCheck className="w-5 h-5 flex-shrink-0" />
                <span>Permissões</span>
              </Link>
            </li>
          </PermissionGuard>
        </ul>
      </div>
    </div>
  );
}
