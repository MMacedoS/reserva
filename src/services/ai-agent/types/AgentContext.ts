export interface PendingCommand {
  type: "create_reservation" | "create_reservation_cpf" | "create_reservation_amount" | "create_reservation_code";
  data: {
    apartmentName: string;
    customerName: string;
    customerCode?: string;
    checkin?: string;
    checkout?: string;
    amount?: number;
  };
}

export class AgentContext {
  private pendingCommand: PendingCommand | null = null;

  setPendingCommand(command: PendingCommand): void {
    this.pendingCommand = command;
  }

  getPendingCommand(): PendingCommand | null {
    return this.pendingCommand;
  }

  clearPendingCommand(): void {
    this.pendingCommand = null;
  }

  hasPendingCommand(): boolean {
    return this.pendingCommand !== null;
  }
}
