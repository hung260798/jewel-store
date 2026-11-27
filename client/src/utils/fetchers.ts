import { ITEMS_PER_PAGE } from "@/constants";
import { axiosClient } from "@/libraries/axiosConfig";
import { FilterCriteria, Product } from "@/types";
import { GetList } from "@/types/entityTypes";

export async function filterProducts(params: FilterCriteria) {
  const {
    categoryId,
    supplierId,
    priceRange,
    sortBy,
    sortOrder,
    skip = 0,
    limit = ITEMS_PER_PAGE,
    keyword,
  } = params;
  const searchParams = {
    active: true,
    isDeleted: false,
    categoryId,
    supplierId,
    sortBy,
    sortOrder,
    skip,
    limit,
    fromPrice: priceRange?.[0],
    toPrice: priceRange?.[1],
    name: keyword,
    productName: keyword,
  };
  const finalParams = Object.fromEntries(
    Object.entries(searchParams).filter(([, v]) => v != null && v !== "")
  );
  const response = await axiosClient.get<GetList<Product>>("/products", {
    params: finalParams,
  });
  return response.data;
}

// export function createQueryOpts({ path, info }) {
//   return {
//     queryKey: [path, info],
//     queryFn: async ({ queryKey }) => {
//       const [path, info] = queryKey;
//       const response = await axiosClient.get<GetList<unknown>>(`/${path}`, {
//         params: info.query,
//       });
//       return response.data;
//     },
//   };
// }
