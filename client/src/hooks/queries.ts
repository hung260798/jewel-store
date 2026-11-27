import { useDebounce } from "@uidotdev/usehooks";
import useStore, { selectCriteria } from "./store";
import { useQuery } from "@tanstack/react-query";
import { GetList } from "@/types/entityTypes";
import { filterProducts } from "@/utils/fetchers";
import { FilterCriteria, Product } from "@/types";

export const useDebounceFilter = ({
  staticProducts,
  staticAmount,
  constCriteria,
}: {
  staticProducts: Product[];
  staticAmount: number;
  constCriteria: FilterCriteria | undefined;
}) => {
  const filterCriteria = useStore(selectCriteria);
  const debounceCriteria = useDebounce(filterCriteria, 600);
  const queryResult = useQuery<undefined | GetList<Product>>({
    queryKey: ["products", { ...debounceCriteria, ...constCriteria }],
    queryFn: ({ queryKey }) => {
      const [_, criteria] = queryKey;
      if (criteria == null) return;
      return filterProducts(criteria as FilterCriteria);
    },
    initialData:
      debounceCriteria == null
        ? { results: staticProducts, amountResults: staticAmount }
        : undefined,
  });
  return queryResult;
};
