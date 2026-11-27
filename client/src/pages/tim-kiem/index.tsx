import ProductsPage from "@/components/PageSections/ProductsPage";
import useStore from "@/hooks/store";
import { SearchOutlined } from "@ant-design/icons";

function SearchPage() {
  const searchKeyword = useStore(
    (state) => state.data.products.filters.criteria.current?.keyword
  );

  return (
    <ProductsPage
      filters={[]}
      amountOfProducts={0}
      products={[]}
      pageTitle="Tim kiem"
      slots={{
        hero: (
          <h3 className="flex justify-center items-center h-40 gap-2">
            <SearchOutlined /> Kết quả tìm kiếm cho:
            <strong>{searchKeyword}</strong>
          </h3>
        ),
      }}
    />
  );
}

export default SearchPage;
