import { useQueryClient } from "@tanstack/react-query";

export function useInvalidateAllQueries() {
  const queryClient = useQueryClient();

  const invalidateAll = async () => {
    try {
      // Invalida todas as queries
      await queryClient.invalidateQueries({});

      console.log("Todas as queries foram invalidadas e vão refazer o fetch");
    } catch (error) {
      console.error("Erro ao invalidar queries:", error);
    }
  };

  return { invalidateAll };
}
