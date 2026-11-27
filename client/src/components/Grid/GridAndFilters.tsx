import { ProductCard } from "@/components/Cards/Product";
import FilterDropdown, {
  NameAndId,
  Sorter,
} from "@/components/Dropdowns/Filter";
import NoProduct from "@/components/Placeholders/NoProduct";
import { ITEMS_PER_PAGE } from "@/constants";
import useStore, { selectCriteria } from "@/hooks/store";
import { Product } from "@/types";
import { FilterCriteria } from "@/types/store";
import { FilterOutlined, SortAscendingOutlined } from "@ant-design/icons";
import { Button, Modal, Pagination, Select, Spin, Tag } from "antd";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import styles from "./style.module.css";
import { useDebounceFilter } from "@/hooks/queries";

export default function GridAndFilters({
  filters,
  data: { products: staticProducts, amountOfProducts: staticAmountOfProducts },
  constCriteria,
}: GridAndFiltersProps) {
  const { isLoading: loading } = useDebounceFilter({
    staticProducts,
    staticAmount: staticAmountOfProducts,
    constCriteria,
  });
  const topRef = useRef<HTMLDivElement>(null);
  const skip = useStore((state) =>
    state.data.products.filters.criteria.current
      ? state.data.products.filters.criteria.current.skip || "0"
      : "0"
  );

  const onPageChange = useCallback(() => {
    const rect = topRef.current?.getBoundingClientRect();
    if (!rect) return;
    const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
    if (!isVisible) {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      useStore.setState((state) => {
        // state.data.products.filters.result = null;
        state.data.products.filters.criteria.current = null;
      });
    };
  }, []);

  useEffect(() => {
    if (constCriteria) {
      useStore.setState((state) => {
        state.data.products.filters.criteria.default = constCriteria;
      });
    }
    return () =>
      useStore.setState((state) => {
        state.data.products.filters.criteria.default = {};
      });
  }, [constCriteria]);

  return (
    <>
      <div
        id="grid-top"
        ref={topRef}
      ></div>
      <FilterList filters={filters} />
      <Spin spinning={loading}>
        <ItemGrid
          {...{
            staticProducts,
            staticAmountOfProducts,
            skip,
            onPageChange,
            constCriteria: constCriteria || {},
          }}
        />
      </Spin>
    </>
  );
}

const ItemGrid = memo(function ItemGrid({
  staticProducts,
  staticAmountOfProducts,
  skip: skipStr,
  onPageChange,
  constCriteria,
}: {
  staticProducts: Product[];
  staticAmountOfProducts: number;
  constCriteria: Partial<FilterCriteria>;
  skip: string;
  onPageChange: () => void;
}) {
  const { data } = useDebounceFilter({
    staticProducts,
    staticAmount: staticAmountOfProducts,
    constCriteria,
  });
  const products = data?.results ?? staticProducts;
  const amount = data?.amountResults ?? staticAmountOfProducts;
  const currentPage = Number(skipStr) / ITEMS_PER_PAGE + 1;
  const isEmpty = products == null || products.length == 0;

  return !isEmpty ? (
    <>
      <div className="mx-auto grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {products?.map((product) => {
          return (
            <ProductCard
              key={product._id}
              product={product}
              hoverTransform={true}
            />
          );
        })}
      </div>
      <Pagination
        align="center"
        defaultCurrent={1}
        current={currentPage}
        pageSize={ITEMS_PER_PAGE}
        onChange={(page, pageSize) => {
          const skipStr = (pageSize * (page - 1)).toString();
          const limitStr = pageSize.toString();
          useStore.setState((state) => {
            if (state.data.products.filters.criteria.current) {
              state.data.products.filters.criteria.current.skip = skipStr;
              state.data.products.filters.criteria.current.limit = limitStr;
            } else {
              state.data.products.filters.criteria.current = {
                skip: skipStr,
                limit: limitStr,
              };
            }
          });
          onPageChange();
        }}
        total={amount}
        style={{ padding: "2rem" }}
        showSizeChanger={false}
      />
    </>
  ) : (
    <NoProduct />
  );
});

type FilterProps = Parameters<typeof FilterDropdown>[0];

type GridAndFiltersProps = {
  filters: FilterProps[];
  data: { products: Product[]; amountOfProducts: number };
  constCriteria?: Partial<FilterCriteria>;
};

const predicate = (v: object): v is FilterProps & { options: NameAndId[] } =>
  "options" in v;

function FilterIndicators(props: { filters: FilterProps[] }) {
  const { filters } = props;
  // const criteria = useProductFilterImmer((s) => s.filterCriteria);
  const criteria = useStore(selectCriteria);
  const categoryOptions =
    filters.filter(predicate).find((f) => f.fKey === "categoryId")?.options ||
    [];
  const supplierOptions =
    filters.filter(predicate).find((f) => f.fKey === "supplierId")?.options ||
    [];
  const filteringCategories = (criteria?.categoryId || [])
    .map((id) => categoryOptions.find((option) => option._id === id)?.name)
    .filter((s) => !!s);
  const filteringSuppliers = (criteria?.supplierId || [])
    .map((id) => supplierOptions.find((option) => option._id === id)?.name)
    .filter((s) => !!s);
  const tags = [...filteringCategories, ...filteringSuppliers];
  const maxDisplay = 4;

  return (
    <div className="hidden lg:flex gap-1 h-6">
      {tags.slice(0, maxDisplay).map((tag, index) => {
        return (
          <Tag
            color="cyan"
            key={`${tag}-${index}`}
            className="max-w-[20%] overflow-hidden text-ellipsis"
          >
            {tag}
          </Tag>
        );
      })}
      {maxDisplay < tags.length && (
        <Tag color="cyan">+{tags.length - maxDisplay}</Tag>
      )}
    </div>
  );
}

function FilterList(props: { filters: FilterProps[] }) {
  const { filters } = props;
  const eraseCriteria = useStore((s) => s.data.products.filters.resetCriteria);
  const setCriteria = useStore((s) => s.data.products.filters.setCriteria);
  const setIds = useStore((s) => s.ui.overlays.setIds);
  const [modalOpening, setModalOpening] = useState(false);

  useEffect(() => {
    const handleDocumentClick = () => setIds([]);
    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, [setIds]);

  if (!filters.length) {
    return null;
  }
  return (
    <div className="mb-4">
      {/* Filters mobile */}
      <Button
        className="lg:hidden mx-auto"
        size="large"
        onClick={() => setModalOpening(true)}
      >
        <FilterOutlined />
        <SortAscendingOutlined />
        Bộ lọc
      </Button>
      <Modal
        open={modalOpening}
        onCancel={() => setModalOpening(false)}
        footer={null}
        centered={false}
        width={380}
        closable={true}
        wrapClassName={styles.mobileFilterModal}
        className="!rounded-2xl"
        style={{ top: 12 }}
      >
        <div className="mx-1 my-2">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
                Lọc sản phẩm
              </p>
              <h3 className="text-base font-semibold text-slate-800">Bộ lọc</h3>
            </div>
            <Button
              type="text"
              onClick={() => {
                eraseCriteria();
                setModalOpening(false);
              }}
              className="!px-0 !text-blue-600"
            >
              Xóa tất cả
            </Button>
          </div>

          <div className={`flex flex-col gap-2 ${styles.modalInner}`}>
            {filters.map((filter) => {
              return (
                <div
                  key={filter.fKey}
                  className="rounded-xl bg-slate-50 p-2"
                >
                  <FilterDropdown {...filter} />
                </div>
              );
            })}

            <div className="rounded-xl bg-slate-50 p-2">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Sắp xếp theo
              </span>
              <Select
                style={{ width: "100%" }}
                options={[
                  { value: "Sản phẩm mới nhất" },
                  { value: "Sản phẩm bán chạy nhất" },
                  { value: "Giá cao đến thấp" },
                  { value: "Giá thấp đến cao" },
                ]}
                defaultValue={"Sản phẩm mới nhất"}
                onSelect={(value) => {
                  switch (value) {
                    case "Sản phẩm mới nhất": {
                      setCriteria((currentCrit) => ({
                        ...currentCrit,
                        sortBy: "updatedDate",
                        sortOrder: "-1",
                      }));
                      break;
                    }
                    case "Sản phẩm bán chạy nhất": {
                      setCriteria((currentCrit) => ({
                        ...currentCrit,
                        sortBy: "amountSold",
                        sortOrder: "-1",
                      }));
                      break;
                    }
                    case "Giá cao đến thấp": {
                      setCriteria((currentCrit) => ({
                        ...currentCrit,
                        sortBy: "price",
                        sortOrder: "-1",
                      }));
                      break;
                    }
                    case "Giá thấp đến cao": {
                      setCriteria((currentCrit) => ({
                        ...currentCrit,
                        sortBy: "price",
                        sortOrder: "1",
                      }));
                      break;
                    }
                  }
                }}
              />
            </div>

            <Button
              type="primary"
              block
              onClick={() => {
                setModalOpening(false);
              }}
              size="large"
            >
              Áp dụng
            </Button>
          </div>
        </div>
      </Modal>
      <div className="hidden lg:flex flex-row justify-between items-center">
        {/* Filters desktop */}
        <div className="py-4 ">
          <h5>Bộ lọc</h5>
          <div className="flex flex-wrap gap-1 items-center">
            {filters.map((filter, index) => {
              return (
                <FilterDropdown
                  key={index}
                  {...filter}
                />
              );
            })}
            <Button
              onClick={() => {
                eraseCriteria();
              }}
              type="link"
            >
              Xóa bộ lọc
            </Button>
          </div>
        </div>
        {/* Sorter */}
        <div className="mt-4 md:mt-0 ">
          <h5>Sắp xếp theo</h5>
          <Sorter />
        </div>
      </div>
      {/** Filtering tags */}
      <FilterIndicators {...props} />
    </div>
  );
}
