import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReservationAgent } from "@/hooks/useReservationAgent";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { Send, Bot, User, Sparkles, Loader2, Mic, MicOff } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export function AIAssistant() {
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<Message[]>([]);
  const { processCommand, loading } = useReservationAgent();
  const {
    isListening,
    transcript,
    isSupported,
    startListening,
    stopListening,
  } = useSpeechRecognition();
  const scrollRef = useRef<HTMLDivElement>(null);

  const exampleCommands = [
    "Criar reserva apartamento 101 para João",
    "Adicionar 2 cervejas apartamento 101",
    "Cadastrar hospede Maria Silva telefone 11999999999",
    "Qual valor apartamento 101",
  ];

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  useEffect(() => {
    if (transcript) {
      setMessage(transcript);
    }
  }, [transcript]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    setHistory((prev) => [...prev, userMessage]);
    const currentMessage = message;
    setMessage("");

    const response = await processCommand(currentMessage);

    const assistantMessage: Message = {
      role: "assistant",
      content: response,
      timestamp: new Date(),
    };

    setHistory((prev) => [...prev, assistantMessage]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const useExample = (cmd: string) => {
    setMessage(cmd);
  };

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Sparkles className="w-6 h-6" />
          Assistente Inteligente de Reservas
        </CardTitle>
        <p className="text-sm text-white/90 mt-1">
          Digite comandos em linguagem natural para gerenciar reservas
        </p>
      </CardHeader>

      <CardContent className="p-6">
        {history.length === 0 && (
          <div className="mb-6 p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
            <p className="text-xs sm:text-sm font-semibold mb-3 flex items-center gap-2 text-gray-700">
              <Bot className="w-4 h-4 text-blue-600 flex-shrink-0" />
              Experimente estes comandos:
            </p>
            <div className="space-y-2">
              {exampleCommands.map((cmd, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left hover:bg-blue-50 transition-colors h-auto py-2 px-3"
                  onClick={() => useExample(cmd)}
                >
                  <span className="text-gray-700 text-xs sm:text-sm break-words whitespace-normal leading-relaxed">
                    {cmd}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        )}

        <div
          ref={scrollRef}
          className="h-[450px] mb-4 p-4 border rounded-lg bg-gradient-to-b from-gray-50 to-white overflow-y-auto"
        >
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-12">
              <Bot className="w-20 h-20 mb-4 opacity-20" />
              <p className="text-lg font-medium text-gray-600">
                Olá! Como posso ajudar?
              </p>
              <p className="text-sm mt-2 text-gray-500">
                Use os comandos acima para começar
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  } animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-md">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] p-4 rounded-lg shadow-sm ${
                      msg.role === "user"
                        ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-none"
                        : "bg-white border border-gray-200 text-gray-800 rounded-bl-none"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </p>
                    <span className="text-xs opacity-70 mt-2 block">
                      {msg.timestamp.toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {msg.role === "user" && (
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center shadow-md">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-3 justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-md">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 p-4 rounded-lg rounded-bl-none shadow-sm">
                    <div className="flex gap-1 items-center">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                      <span className="text-sm text-gray-600 ml-2">
                        Processando...
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={
              isListening ? "Ouvindo..." : "Digite ou fale seu comando..."
            }
            disabled={loading}
            className={`flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 ${
              isListening ? "border-red-500 animate-pulse" : ""
            }`}
          />
          {isSupported && (
            <Button
              onClick={toggleListening}
              disabled={loading}
              variant={isListening ? "destructive" : "outline"}
              className={`transition-all ${
                isListening
                  ? "bg-red-500 hover:bg-red-600 animate-pulse"
                  : "hover:bg-gray-100"
              }`}
              title={isListening ? "Parar de ouvir" : "Falar comando"}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </Button>
          )}
          <Button
            onClick={handleSendMessage}
            disabled={loading || !message.trim()}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow-md"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
