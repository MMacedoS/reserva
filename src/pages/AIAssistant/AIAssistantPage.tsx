import { Sidebar } from "@/components/layout/Sidebar";
import { AIAssistant } from "@/components/AIAssistant";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Bot,
  Calendar,
  CheckCheck,
  Command,
  DollarSign,
  DoorClosed,
  DoorOpen,
  InfoIcon,
  LucideCreditCard,
  LucideShoppingCart,
  MessageCircle,
  User,
  User2,
} from "lucide-react";

export default function AIAssistantPage() {
  return (
    <Sidebar>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Assistente de IA</h1>
          <p className="text-gray-600 mt-2">
            Use comandos em linguagem natural para gerenciar reservas, hóspedes
            e consumos
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_700px] gap-2">
          <AIAssistant />

          <Card className="h-fit sticky top-4">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <CardTitle className="text-lg">
                {" "}
                <Command className="inline-block mr-2" /> Guia de Comandos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="criar-reserva">
                  <AccordionTrigger className="text-blue-600 font-semibold hover:no-underline">
                    <Calendar className="inline-block mr-2" /> Criar Reserva
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        criar reserva apartamento 101 para João
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        fazer reserva apt 102 para Maria valor 150
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        criar reserva apartamento 10 na data de 10 de fevereiro
                        para João
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        criar reserva apartamento 15 de 10 de março até 15 de
                        março para Ana
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        criar reserva apt 10 para cpf 123.456.789-00 valor 200
                      </code>
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mt-3">
                        <p className="text-xs text-gray-700 font-semibold mb-2">
                          📝 Sistema Interativo:
                        </p>
                        <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
                          <li>Se não informar o valor, o sistema pergunta</li>
                          <li>
                            Se houver múltiplos hóspedes, lista todos com CPF
                          </li>
                          <li>
                            Você pode responder com: CPF, nome completo ou
                            sobrenome
                          </li>
                          <li>Exemplo: "123.456.789-00" ou "João Silva"</li>
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="confirmar-reserva">
                  <AccordionTrigger className="text-emerald-600 font-semibold hover:no-underline">
                    <CheckCheck className="inline-block mr-2" /> Confirmar
                    Reserva
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        confirmar reserva 101
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        confirme reserva 102
                      </code>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="checkin">
                  <AccordionTrigger className="text-indigo-600 font-semibold hover:no-underline">
                    <DoorOpen className="inline-block mr-2 text-green-600" />{" "}
                    Fazer Check-in
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        fazer checkin apartamento 101
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        faça check-in apt 102
                      </code>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="consumo">
                  <AccordionTrigger className="text-purple-600 font-semibold hover:no-underline">
                    <LucideShoppingCart className="inline-block mr-2" />{" "}
                    Adicionar Consumo
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        adicionar 2 cervejas apartamento 101
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        add 3 águas apt 102
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        adicione refrigerante apartamento 10
                      </code>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="pagamento">
                  <AccordionTrigger className="text-cyan-600 font-semibold hover:no-underline">
                    <LucideCreditCard className="inline-block mr-2" /> Adicionar
                    Pagamento
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        adicionar pagamento 150 dinheiro apartamento 101
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        add pagamento 200 pix apt 102
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        adicionar pagamento 100 debito apartamento 10
                      </code>
                      <div className="mt-3 p-2 bg-blue-50 rounded">
                        <p className="text-xs font-semibold text-gray-700 mb-1">
                          Métodos aceitos:
                        </p>
                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-0.5 bg-white text-gray-600 rounded text-xs">
                            dinheiro
                          </span>
                          <span className="px-2 py-0.5 bg-white text-gray-600 rounded text-xs">
                            pix
                          </span>
                          <span className="px-2 py-0.5 bg-white text-gray-600 rounded text-xs">
                            debito
                          </span>
                          <span className="px-2 py-0.5 bg-white text-gray-600 rounded text-xs">
                            credito
                          </span>
                          <span className="px-2 py-0.5 bg-white text-gray-600 rounded text-xs">
                            transferencia
                          </span>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="checkout">
                  <AccordionTrigger className="text-red-600 font-semibold hover:no-underline">
                    <DoorClosed className="inline-block mr-2" /> Fazer Checkout
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        fazer checkout apartamento 101
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        faça check-out apt 102
                      </code>
                      <p className="text-xs text-gray-600 mt-2">
                        ⚠️ Certifique-se de que não há saldo pendente
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="cadastrar">
                  <AccordionTrigger className="text-green-600 font-semibold hover:no-underline">
                    <User2 className="inline-block mr-2" /> Cadastrar Hóspede
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        cadastrar hospede Maria Silva telefone 11999999999
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        cadastre hóspede João email joao@email.com
                      </code>
                      <p className="text-xs text-gray-600 mt-2">
                        <AlertTriangle className="inline-block mr-2 text-yellow-500" />{" "}
                        Telefone e email são opcionais
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="consultar">
                  <AccordionTrigger className="text-orange-600 font-semibold hover:no-underline">
                    <DollarSign className="inline-block mr-2" /> Consultar
                    Valores
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        qual valor apartamento 101
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        ver valor apt 102
                      </code>
                      <code className="text-sm text-gray-700 block bg-gray-50 p-2 rounded">
                        consultar valor reserva 421
                      </code>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="exemplo-fluxo">
                  <AccordionTrigger className="text-pink-600 font-semibold hover:no-underline">
                    <MessageCircle className="inline-block mr-2" /> Exemplos de
                    Conversação
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-3 rounded-lg border border-pink-200">
                        <p className="text-xs font-semibold text-pink-700 mb-2">
                          <InfoIcon className="inline-block mr-2" /> Exemplo 1:
                          Sistema pergunta o valor
                        </p>
                        <div className="space-y-1 text-xs">
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você: criar
                            reserva apt 10 para João
                          </p>
                          <p className="text-gray-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA: Qual o
                            valor da diária?
                          </p>
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você: 150
                          </p>
                          <p className="text-green-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA:
                            Reserva criada!
                          </p>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-3 rounded-lg border border-orange-200">
                        <p className="text-xs font-semibold text-orange-700 mb-2">
                          <InfoIcon className="inline-block mr-2" /> Exemplo 2:
                          Múltiplos hóspedes
                        </p>
                        <div className="space-y-1 text-xs">
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você: criar
                            reserva apt 10 para João valor 200
                          </p>
                          <p className="text-gray-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA:
                            Encontrei 3 hóspedes "João". Digite o CPF:
                          </p>
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você:
                            123.456.789-00
                          </p>
                          <p className="text-green-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA:
                            Reserva criada para João Silva!
                          </p>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-cyan-50 to-blue-50 p-3 rounded-lg border border-cyan-200">
                        <p className="text-xs font-semibold text-cyan-700 mb-2">
                          <InfoIcon className="inline-block mr-2" /> Exemplo 3:
                          Responder com nome completo
                        </p>
                        <div className="space-y-1 text-xs">
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você: fazer
                            reserva apt 15 para Maria
                          </p>
                          <p className="text-gray-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA:
                            Encontrei 2 hóspedes "Maria"...
                          </p>
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você: Maria
                            Silva Santos
                          </p>
                          <p className="text-gray-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA: Qual o
                            valor da diária?
                          </p>
                          <p className="text-blue-600">
                            <User className="inline-block mr-2" /> Você: R$ 180
                          </p>
                          <p className="text-green-600">
                            <Bot className="w-4 h-4 text-blue-600" /> IA:
                            Reserva criada!
                          </p>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </div>
    </Sidebar>
  );
}
