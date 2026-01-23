# Assistente de IA para Reservas

## Visão Geral

Agente de IA gratuito que processa comandos em linguagem natural para gerenciar reservas, hóspedes e consumos. Implementado com arquitetura SOLID e Clean Code.

## Arquitetura

### Estrutura de Pastas

```
src/services/ai-agent/
├── types/
│   ├── AgentTypes.ts          # Interfaces e tipos
│   └── AgentContext.ts        # Contexto para comandos pendentes
├── utils/
│   ├── DateUtils.ts           # Utilitários de data
│   └── StringUtils.ts         # Utilitários de string
├── repositories/
│   ├── ApartmentRepository.ts # Busca apartamentos
│   ├── CustomerRepository.ts  # Busca hóspedes
│   ├── ProductRepository.ts   # Busca produtos
│   └── ReservationRepository.ts # Busca reservas
├── commands/
│   ├── CreateReservationCommand.ts   # Criar reserva
│   ├── CreateCustomerCommand.ts      # Cadastrar hóspede
│   ├── AddConsumptionCommand.ts      # Adicionar consumo
│   ├── QueryReservationCommand.ts    # Consultar valores
│   ├── CheckinReservationCommand.ts  # Fazer check-in
│   ├── CheckoutReservationCommand.ts # Fazer checkout
│   ├── ConfirmReservationCommand.ts  # Confirmar reserva
│   └── AddPaymentCommand.ts          # Adicionar pagamento
├── parsers/
│   ├── CreateReservationParser.ts    # Parser de criação
│   ├── CreateCustomerParser.ts       # Parser de cadastro
│   ├── AddConsumptionParser.ts       # Parser de consumo
│   ├── QueryReservationParser.ts     # Parser de consulta
│   ├── CheckinReservationParser.ts   # Parser de check-in
│   ├── CheckoutReservationParser.ts  # Parser de checkout
│   ├── ConfirmReservationParser.ts   # Parser de confirmação
│   ├── AddPaymentParser.ts           # Parser de pagamento
│   ├── ValueResponseParser.ts        # Parser de resposta de valor
│   ├── CpfResponseParser.ts          # Parser de resposta de CPF
│   └── CustomerNameResponseParser.ts # Parser de resposta de nome
├── CommandFactory.ts          # Factory de comandos
└── ReservationAgent.ts        # Serviço principal
```

### Princípios SOLID

#### Single Responsibility Principle

Cada classe tem uma única responsabilidade bem definida. Por exemplo, CreateReservationCommand só cria reservas, ApartmentRepository só busca apartamentos, e StringUtils só manipula strings.

#### Open/Closed Principle

O sistema está aberto para extensão mas fechado para modificação. Para adicionar um novo comando, basta criar um novo Parser e Command sem precisar alterar código existente.

#### Liskov Substitution Principle

Todos os comandos implementam a interface AgentCommand:

```typescript
interface AgentCommand {
  execute(): Promise<string>;
}
```

#### Interface Segregation Principle

Usei interfaces específicas para cada necessidade: CommandParser para parsers e AgentCommand para comandos.

#### Dependency Inversion Principle

As dependências são injetadas via construtor:

```typescript
constructor(params: CreateReservationParams, hooks: AgentHooks) {
  this.params = params;
  this.hooks = hooks;
}
```

### Design Patterns

#### Command Pattern

Cada ação é encapsulada em um comando independente:

```typescript
const command = new CreateReservationCommand(params, hooks);
await command.execute();
```

#### Factory Pattern

O CommandFactory cria comandos baseado na entrada do usuário:

```typescript
const command = factory.createCommand(input);
```

#### Repository Pattern

Repositórios abstraem o acesso aos dados:

```typescript
const apartment = apartmentRepo.findByName(name);
```

#### Strategy Pattern

Diferentes parsers para diferentes tipos de comandos:

```typescript
for (const parser of this.parsers) {
  if (parser.canHandle(input)) {
    return parser.parse(input);
  }
}
```

#### Context Pattern

Sistema de contexto para comandos em múltiplos passos (ex: perguntar valor ou CPF):

```typescript
this.context.setPendingCommand({ type: 'create_reservation_cpf', data: {...} });
```

## Como Usar

### Comandos Disponíveis

#### Criar Reserva

```
criar reserva apartamento 101 para João
fazer reserva apt 102 para Maria Silva valor 150
criar reserva apartamento 10 de 10 de fevereiro para João
criar reserva apartamento 15 de 10 de março até 15 de março para Ana
criar reserva apt 10 para cpf 123.456.789-00 valor 200
```

O sistema é interativo:

- Se não informar o valor, ele pergunta
- Se houver múltiplos hóspedes com o mesmo nome, lista todos e pede o CPF
- Você pode responder com CPF, nome completo ou sobrenome

#### Confirmar Reserva

```
confirmar reserva apartamento 101
confirme reserva apt 102
```

#### Fazer Check-in

```
fazer checkin apartamento 101
faça check-in apt 102
```

#### Adicionar Consumo

```
adicionar 2 cervejas apartamento 101
add 3 águas apt 102
adicione refrigerante apartamento 10
```

#### Adicionar Pagamento

```
adicionar pagamento 150 dinheiro apartamento 101
add pagamento 200 pix apt 102
adicionar pagamento 100 debito apartamento 101
```

Métodos de pagamento aceitos: dinheiro, pix, debito, credito, transferencia

#### Fazer Checkout

```
fazer checkout apartamento 101
faça check-out apt 102
```

#### Cadastrar Hóspede

```
cadastrar hospede Maria Silva telefone 11999999999
cadastre hóspede João email joao@email.com
```

Telefone e email são opcionais.

#### Consultar Valores

```
qual valor apartamento 101
ver valor apt 102
consultar valor reserva 421
```

### Uso Programático

```typescript
import { useReservationAgent } from "@/hooks/useReservationAgent";

function MyComponent() {
  const { processCommand, loading } = useReservationAgent();

  const handleCommand = async () => {
    const response = await processCommand(
      "criar reserva apartamento 101 para João",
    );
    console.log(response);
  };
}
```

## Vantagens

### Gratuito

Sem custos, não usa API externa e funciona offline.

### Integrado

Usa os hooks existentes do sistema, mantém todas as validações e dispara alertas automáticos.

### Extensível

Fácil de adicionar novos comandos. A arquitetura modular segue SOLID.

### Clean Code

Sem comentários desnecessários, nomes autodescritivos, evita else quando possível, funções pequenas e focadas.

## Adicionar Novo Comando

### 1. Criar Command

```typescript
// commands/NewActionCommand.ts
export class NewActionCommand implements AgentCommand {
  async execute(): Promise<string> {
    // Implementação
  }
}
```

### 2. Criar Parser

```typescript
// parsers/NewActionParser.ts
export class NewActionParser implements CommandParser {
  canHandle(input: string): boolean {
    return /^pattern/.test(input);
  }

  parse(input: string): AgentCommand | null {
    return new NewActionCommand(params, hooks);
  }
}
```

### 3. Registrar no Factory

```typescript
// CommandFactory.ts
this.parsers = [
  // ... existentes
  new NewActionParser(hooks),
];
```

## Tecnologias

- TypeScript
- React
- React Query (TanStack Query)
- Hooks customizados
- Regex para parsing
- Web Speech API (reconhecimento de voz)

## Fluxo de Execução

```
Usuário digita/fala comando
       ↓
ReservationAgent.processCommand()
       ↓
CommandFactory.createCommand()
       ↓
Parser.canHandle() → Parser.parse()
       ↓
Command.execute()
       ↓
Repository busca dados
       ↓
Hook executa ação
       ↓
Retorna resposta formatada
```

## Interface

Acesse em: `/ai-assistant`

Features:

- Chat interativo
- Reconhecimento de voz
- Histórico de mensagens
- Guia de comandos com exemplos
- Feedback visual
- Loading states

## Segurança

Validações nos comandos, sanitização de inputs, uso de hooks existentes, sem execução de código arbitrário.

## Performance

Processamento local sem chamadas de rede, regex otimizado, repositórios em memória, lazy loading de componentes.

## Testes

Exemplo de teste unitário:

```typescript
describe("CreateReservationParser", () => {
  it("should parse reservation command", () => {
    const parser = new CreateReservationParser(hooks, context);
    const input = "criar reserva apartamento 101 para João";

    expect(parser.canHandle(input)).toBe(true);
    const command = parser.parse(input);
    expect(command).toBeInstanceOf(CreateReservationCommand);
  });
});
```
