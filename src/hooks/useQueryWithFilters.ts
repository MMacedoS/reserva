import { type UseQueryOptions, useQuery } from "@tanstack/react-query";

interface QueryWithFiltersConfig<TData, TFilters extends Record<string, any>> {
  queryKey: (string | number | boolean)[];
  queryFn: () => Promise<TData>;
  filters: TFilters;
  options?: Omit<UseQueryOptions<TData>, "queryKey" | "queryFn">;
}

export function useQueryWithFilters<TData, TFilters extends Record<string, any>>({
  queryKey,
  queryFn,
  filters,
  options,
}: QueryWithFiltersConfig<TData, TFilters>) {
  const filterValues = Object.values(filters).filter(
    (value) => value !== undefined && value !== null && value !== ""
  );

  return useQuery<TData>({
    queryKey: [...queryKey, ...filterValues],
    queryFn,
    ...options,
  });
}
