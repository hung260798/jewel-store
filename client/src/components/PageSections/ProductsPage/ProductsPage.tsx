import GridAndFilters from "@/components/Grid/GridAndFilters";
import { LazyFadeImage } from "@/components/Images";
import { API_URL, ASSET_URL } from "@/constants/URLS";
import { Category, Product } from "@/types";
import { FilterCriteria } from "@/types/store";
import { appendDomain, cn } from "@/utils/string";
import Head from "next/head";

export default function ProductsPage({
  filters,
  products: staticProducts,
  amountOfProducts: staticAmount,
  category,
  pageTitle,
  slots = {},
  constCriteria,
  heroImage,
}: Props) {
  const heroImg =
    heroImage ??
    (category ? appendDomain(category.coverImageUrl || "", ASSET_URL) : null);
  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>

      {/* Products Grid */}
      <div className={`bg-white`}>
        <div className={cn("mx-auto max-w-[1120px] w-full xl:w-[1120px] pb-2")}>
          {slots.hero}
          {heroImg && (
            <LazyFadeImage
              domain={API_URL}
              src={heroImg}
              className="w-full mx-auto max-h-[30rem] object-cover aspect-[2/1] xl:aspect-[3/1]"
              rootClassName="w-full"
              fallback="/jewelry-dark-navy-blue-background-illustration-rich-color-shine-sparkle-luxurious-sophisticated-327540114.webp"
            />
          )}
          <GridAndFilters
            filters={filters}
            data={{ products: staticProducts, amountOfProducts: staticAmount }}
            constCriteria={constCriteria}
          />
        </div>
      </div>
    </>
  );
}

interface Props {
  filters: Parameters<typeof GridAndFilters>[0]["filters"];
  products: Product[];
  amountOfProducts: number;
  category?: Category;
  pageTitle: string;
  slots?: Record<string, React.ReactNode>;
  constCriteria?: Partial<FilterCriteria>;
  heroImage?: string;
}
