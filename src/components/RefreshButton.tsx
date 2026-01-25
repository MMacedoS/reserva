import { Button } from "@/components/ui/button";
import { useInvalidateAllQueries } from "@/hooks/useInvalidateAllQueries";
import { RotateCw } from "lucide-react";

export function RefreshButton() {
  const { invalidateAll } = useInvalidateAllQueries();

  return (
    <Button onClick={invalidateAll}>
      <RotateCw className="animate-spin" />
    </Button>
  );
}
