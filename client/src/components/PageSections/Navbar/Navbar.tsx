import { ASSET_URL } from "@/constants/URLS";
import useStore from "@/hooks/store";
import { axiosClient } from "@/libraries/axiosConfig";
import { Product } from "@/types";
import { Category, GetMany, WithId } from "@/types/entityTypes";
import { devLog } from "@/utils/log";
import { appendDomain, cn } from "@/utils/string";
import {
  HeartOutlined,
  LoadingOutlined,
  LogoutOutlined,
  MenuOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "@uidotdev/usehooks";
import { Avatar, Badge, Dropdown, Grid, Space, Spin, message } from "antd";
import { ItemType } from "antd/es/menu/interface";
import { signOut, useSession } from "next-auth/react";
import { default as Image, default as NextImage } from "next/image";
import Link from "next/link";
import router, { SingletonRouter } from "next/router";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import style from "./style.module.css";
import diamondImage from "home.png";
import { ITEMS_PER_PAGE } from "@/constants";
import { filterProducts } from "@/utils/fetchers";

export default function Navbar() {
  const timeoutSearch = useRef<NodeJS.Timeout>();
  const navbarRef = useRef<HTMLDivElement>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const setGlobalLoading = useStore((state) => state.ui.loading.setLoading);
  const { data: session } = useSession();
  const user = session?.user;
  const setCriteria = useStore(
    (state) => state.data.products.filters.setCriteria
  );
  const search: (word: string) => void = (word) => {
    setCriteria({ keyword: word });
  };
  const noOfCartItemShow = 5;

  const accountBtn = (
    <CustomDropdown
      overlayStyle={{ zIndex: 10 }}
      trigger={["click"]}
      menu={{
        items: user
          ? [
              {
                key: "information",
                label: (
                  <Link
                    className="p-2 block"
                    href={"/tai-khoan"}
                  >
                    <Space>
                      <UserOutlined />
                      <span>Tài khoản</span>
                    </Space>
                  </Link>
                ),
                style: { padding: 0 },
              },
              {
                style: { padding: 0 },
                key: "logout",
                label: (
                  <Link
                    href={"/dang-nhap"}
                    className="block p-2"
                    onClick={async () => {
                      setGlobalLoading(true);
                      try {
                        await signOut({ redirect: false });
                      } catch (error) {
                        devLog(error);
                      }
                      setTimeout(() => {
                        setGlobalLoading(false);
                      }, 1000);
                    }}
                  >
                    <Space>
                      <LogoutOutlined />
                      <span>Đăng xuất</span>
                    </Space>
                  </Link>
                ),
              },
            ]
          : [
              {
                key: "login",
                label: (
                  <Link
                    href={"/dang-nhap"}
                    className="block"
                  >
                    <Space>
                      <UserOutlined />
                      <span>Đăng nhập</span>
                    </Space>
                  </Link>
                ),
              },
              {
                key: "register",
                label: (
                  <Link
                    href={"/dang-ky"}
                    className="block"
                  >
                    <Space>
                      <LogoutOutlined />
                      <span>Đăng ký</span>
                    </Space>
                  </Link>
                ),
              },
            ],
      }}
      placement="bottomRight"
      badgeProps={{}}
      Icon={UserOutlined}
    />
  );

  return (
    <>
      <nav
        ref={navbarRef}
        className="w-full bg-white dark:bg-gray-900 py-2 mb-0 shadow"
      >
        <div className="lg:hidden">
          <div className="relative w-full flex items-center justify-between px-3 py-2">
            <Link
              href="/"
              className="items-center"
            >
              <Image
                width={30}
                height={30}
                src={"/home.png"}
                alt={"Diamond"}
              />
            </Link>

            <div className="flex items-center gap-x-3">
              <CartItemsDropdown noOfCartItemShow={noOfCartItemShow} />
              {accountBtn}
              <MenuToggle />
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="relative w-full xl:w-[1120px] flex flex-wrap items-center mx-auto p-1 ">
            <div className="text-center justify-center px-1">
              <Link
                href="/"
                className="items-center"
              >
                <Image
                  width={30}
                  height={30}
                  src={"/home.png"}
                  alt={"Diamond"}
                />
              </Link>
            </div>

            <div className="flex order-2 lg:order-3 grow items-center justify-end gap-x-3">
              <div className="relative hidden w-full sm:block grow min-w-0">
                <SearchBar
                  search={search}
                  router={router}
                  timeoutSearch={timeoutSearch}
                />
              </div>

              <CartItemsDropdown noOfCartItemShow={noOfCartItemShow} />
              {accountBtn}
            </div>

            <div className="h-5 order-1 lg:block lg:order-2"></div>

            <div
              className={cn(
                "order-3 w-full absolute lg:static top-full left-0 z-20 bg-white shadow-lg lg:shadow-none rounded-b-lg lg:h-10 lg:flex lg:items-center lg:justify-between lg:w-auto lg:order-1",
                "transition-all ease-in-out duration-300 lg:transition-none",
                "opacity-0 pointer-events-none lg:pointer-events-auto lg:opacity-100"
              )}
            >
              <div
                className="relative"
                onMouseLeave={() => setShowDropdown(false)}
              >
                <ul
                  className={cn(
                    "lg:h-10 lg:flex lg:flex-row items-center p-1 mt-1 lg:p-0 lg:mt-0 font-medium border border-t-0 border-gray-100 lg:border-0 dark:border-gray-700 bg-white lg:bg-white dark:bg-gray-800 lg:dark:border-gray-900 rounded-lg",
                    "hidden lg:flex"
                  )}
                >
                  {menuLinks.map(([label, path]) => (
                    <li
                      key={`link: ${path}`}
                      className="p-3"
                    >
                      <Link
                        href={path}
                        onMouseEnter={() => {
                          setShowDropdown(path === "/san-pham");
                        }}
                        className={cn(
                          "block py-2 px-4 w-full text-start text-gray-900 rounded hover:bg-gray-100 dark:text-white dark:hover:bg-gray-700 dark:hover:text-white dark:border-gray-700",
                          "lg:text-center lg:hover:bg-transparent lg:hover:text-blue-700 lg:p-0 lg:dark:hover:text-blue-500  lg:dark:hover:bg-transparent"
                        )}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <CategoriesDropdown
                  showDropdown={showDropdown}
                  setShowDropdown={setShowDropdown}
                />
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}

function CategoriesDropdown({
  showDropdown,
  setShowDropdown,
}: {
  showDropdown: boolean;
  setShowDropdown: (state: boolean) => void;
}) {
  const {
    data: categories,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      axiosClient
        .get<GetMany<CategoryAndId>>(`/categories?active=true&isDeleted=false`)
        .then((response) => response.data)
        .then((data) => data.results),
  });
  const [itemHovering, setItemHovering] = useState<CategoryAndId | undefined>(
    categories?.[0]
  );

  return (
    <div
      className={cn(
        "absolute z-10 top-full hidden lg:block transition-all",
        showDropdown && !error
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 -translate-y-4 pointer-events-none"
      )}
    >
      <div
        className={`mt-3 py-2 left-0 lg:min-w-[700px] lg:max-w-[90vw] shadow-lg bg-white rounded-md border overflow-y-auto`}
      >
        {isLoading || error ? (
          <div className="min-w-[320px] max-w-[90vw] min-h-[300px] flex items-center justify-center">
            <Spin />
          </div>
        ) : (
          <div>
            <div className="flex">
              <div className="border-r border-gray-300">
                <ul className="max-h-[600px] overflow-y-auto overflow-x-hidden text-sm">
                  {categories?.map((item, index) => {
                    return (
                      <li
                        key={item?._id ?? index}
                        className={cn(
                          "cursor-pointer rounded transition-colors duration-200 hover:bg-gray-50 hover:text-blue-700 ",
                          style.transition,
                          "px-2"
                        )}
                        onMouseEnter={() => {
                          if (item) {
                            setItemHovering(item);
                          }
                        }}
                      >
                        <Link
                          href={{ pathname: `/${item?.slug}` }}
                          onClick={() => {
                            setShowDropdown(false);
                            useStore.setState((state) => {
                              // state.data.products.filters.result = null;
                              state.data.products.filters.criteria.current =
                                null;
                            });
                          }}
                          className="w-full h-full inline-block p-2 px-4 max-w-[15rem] rounded"
                        >
                          {item?.name ?? "Category..."}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="min-w-[320px] max-w-[90vw] p-4">
                {Array.isArray(itemHovering?.children) &&
                itemHovering?.children ? (
                  <ul className="flex flex-wrap gap-5">
                    {itemHovering.children.map((item, index) => {
                      return (
                        <li
                          key={item?._id ?? index}
                          className="mb-4 min-w-[160px]"
                        >
                          <Link
                            href={"#"}
                            className="font-semibold text-[1.25rem] hover:text-blue-700 transition-colors duration-200"
                          >
                            {item?.name || "Category"}
                          </Link>
                          {Array.isArray(item?.children) &&
                            item?.children.length > 0 && (
                              <ul className="mt-2 space-y-1 text-sm text-gray-600">
                                {item.children.map((child, childIndex) => {
                                  return (
                                    <li key={child?._id ?? childIndex}>
                                      <Link
                                        href={"#"}
                                        className="block rounded px-1 py-0.5 hover:bg-gray-100 hover:text-blue-700 transition-colors duration-200"
                                      >
                                        {child?.name || "Lvl3 category"}
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="p-6 text-sm text-gray-500">
                    Chọn danh mục để xem chi tiết.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CartItemsDropdown(props: CartItemsDropdownProps) {
  const { noOfCartItemShow } = props;
  const { data: session } = useSession();
  const user = session?.user;
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.sm;
  const cartItems = useStore((state) => state.data.cart.items.all);
  const dropdownMenuItems: ItemType[] = user
    ? [
        ...cartItems.slice(0, noOfCartItemShow).map((item, index) => ({
          key: index.toString(),
          label: (
            <Link href={`/san-pham/${item.product.slug}`}>
              <div className="ml-3 md:py-2 md:flex justify-between w-[70vw] md:w-[50vw] max-w-[600px]">
                <div className="md:basis-1/2 py-2 truncate">
                  {item.product?.name}
                </div>
                <div className="py-2">
                  {item.product?.price?.toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  })}
                </div>
              </div>
            </Link>
          ),
          icon: (
            <Badge
              color="blue"
              count={item.quantity}
            >
              <Link href={`/san-pham/${item.product.slug}`}>
                <Avatar
                  shape="square"
                  size="large"
                  src={appendDomain(item.product.imageUrl || "", ASSET_URL)}
                />
              </Link>
            </Badge>
          ),
        })),
        {
          key: "view-cart",
          label: (
            <Link href={`/gio-hang`}>
              <div className="ml-3 md:py-2 w-[70vw] md:w-[50vw] max-w-[600px] text-center">
                Xem tất cả
              </div>
            </Link>
          ),
        },
      ]
    : [
        {
          key: "no_user",
          label: <div>Vui lòng đăng nhập để thêm vào giỏ hàng !!!</div>,
        },
      ];

  const renderCustomDropdown = (menu: ReactNode) => {
    if (isMobile) {
      return (
        <div className={`${style["mobile-dropdown-overlay"]}`}>{menu}</div>
      );
    }
    return menu;
  };

  return (
    <CustomDropdown
      // overlayStyle={{ zIndex: 10 }}
      menu={{
        items: dropdownMenuItems,
      }}
      popupRender={renderCustomDropdown}
      trigger={["click"]}
      placement="bottomRight"
      overlayClassName={isMobile ? style["mobile-dropdown-container"] : ""}
      Icon={ShoppingCartOutlined}
      badgeProps={{
        count: user ? cartItems?.length : 0,
        className: "select-none",
      }}
    />
  );
}

/**
 * Search Bar Sub-component
 */
function SearchBar({
  search: search,
  router,
  timeoutSearch,
  onSearchSuccess,
  isMobile = false,
}: {
  search: (val: string) => void;
  router: SingletonRouter;
  timeoutSearch: React.MutableRefObject<NodeJS.Timeout | undefined>;
  onSearchSuccess?: () => void;
  isMobile?: boolean;
}) {
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebounce(keyword, 500);
  const {
    data,
    isLoading: isSearching,
    isError,
    refetch,
  } = useQuery({
    queryKey: [
      "products",
      {
        keyword: debouncedKeyword.trim(),
        skip: "0",
        limit: String(ITEMS_PER_PAGE),
      },
    ] as const,
    queryFn: async function ({ queryKey }) {
      const { keyword: kwTrim, ...otherParams } = queryKey[1];
      if (!kwTrim) {
        return { results: [], amountResults: 0 };
      }
      return filterProducts({ keyword: kwTrim, ...otherParams });
    },
  });
  const [showing, setShowing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const { results = [] } = data || {};

  useEffect(() => {
    if (debouncedKeyword.trim() === keyword.trim() && keyword.trim() !== "") {
      setShowing(true);
    } else {
      setShowing(false);
    }
  }, [debouncedKeyword, keyword]);

  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!searchRef.current || !target || searchRef.current.contains(target)) {
        return;
      }

      setShowing(false);
      setExpanded(false);
    };

    document.addEventListener("mousedown", clickHandler);
    return () => {
      document.removeEventListener("mousedown", clickHandler);
    };
  }, []);

  const handleSearch = async () => {
    if (!keyword) {
      message.error("Vui lòng nhập tên sản phẩm!!");
      return;
    }

    if (timeoutSearch.current) {
      clearTimeout(timeoutSearch.current);
    }

    await search(keyword);
    router.push(`/tim-kiem`);

    if (isMobile) {
      setKeyword("");
      onSearchSuccess?.();
    } else {
      timeoutSearch.current = setTimeout(() => {
        setKeyword("");
      }, 2000);
    }
  };

  return (
    <div
      ref={searchRef}
      className={cn(
        "relative md:ml-2 w-full min-w-0 h-10 flex items-center transition-all duration-300 ease-out"
      )}
    >
      {/* Normal search bar inside navbar */}
      <div
        className={cn(
          "relative z-50 w-full transition-all duration-300 ease-out",
          expanded && "opacity-0 pointer-events-none"
        )}
      >
        <div className="relative w-full h-10 rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-300 ease-out">
          <input
            value={keyword}
            type="text"
            className={cn(
              "block w-full h-10 p-2 pl-4 pr-12 text-sm text-gray-900 border border-slate-200 rounded-lg outline-1 outline-blue-300 transition-all duration-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white",
              "bg-transparent focus-within:bg-gray-50 rounded-lg",
              "border-slate-200 bg-white"
            )}
            placeholder="Nhập sản phẩm ..."
            onFocus={() => setExpanded(true)}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
            }}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button
            className={cn(
              "absolute inset-y-0 right-0 flex items-center justify-center transition duration-150 ease-in-out focus:outline-none bg-blue-500 text-white rounded-e-lg",
              "border-primary px-3 py-2 text-sm font-medium uppercase rounded-r-lg"
            )}
            style={{ height: "2.5rem" }}
            type="button"
            onClick={handleSearch}
            aria-label="Search"
          >
            <SearchOutlined style={isMobile ? { fontSize: "1.2rem" } : {}} />
          </button>
        </div>
      </div>

      {/* Fullscreen - Overlay search bar and result panel */}
      {expanded && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-md transition-all duration-300 ease-out"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(false);
          }}
        >
          <div className="relative mx-auto mt-16 w-[min(1120px,calc(100vw-24px))] rounded-2xl bg-white/90 shadow-2xl shadow-slate-900/20 backdrop-blur-md overflow-hidden">
            <div className="relative w-full h-12 rounded-t-2xl border-b border-slate-200 bg-white">
              <input
                value={keyword}
                type="text"
                className="block w-full h-12 border-0 bg-transparent px-4 pr-12 text-sm text-gray-900 outline-none placeholder:text-slate-400"
                placeholder="Nhập sản phẩm ..."
                autoFocus
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              />
              <button
                className="absolute inset-y-0 right-0 flex items-center justify-center bg-blue-500 px-4 text-white"
                type="button"
                onClick={handleSearch}
                aria-label="Search"
              >
                <SearchOutlined />
              </button>
            </div>

            {showing || expanded ? (
              <div
                className={cn(
                  "bg-white transition-all duration-300 ease-out overflow-hidden",
                  "max-h-[400px]"
                )}
              >
                {isError ? (
                  <div
                    className="flex flex-col items-center justify-center gap-1.5 py-4 px-3 text-center text-sm text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <div className="flex items-center gap-1.5 font-medium">
                      <WarningOutlined />
                      <span>Có lỗi xảy ra khi tìm kiếm</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        // e.stopPropagation();
                        refetch();
                      }}
                      className="text-xs text-blue-500 hover:text-blue-600 underline cursor-pointer"
                    >
                      Thử lại
                    </button>
                  </div>
                ) : isSearching ||
                  (!results.length &&
                    keyword.trim() !== "" &&
                    keyword.trim() === debouncedKeyword.trim()) ? (
                  <div className="text-center px-2 py-1 text-sm text-slate-500">
                    {isSearching ? <LoadingOutlined /> : "Không tìm thấy"}
                  </div>
                ) : null}

                {!isError && results.length > 0 ? (
                  <ul>
                    {results.slice(0, 4).map((product) => (
                      <li
                        key={`result-${product._id}`}
                        className="can-hover:hover:bg-gray-200 can-hover:hover:text-blue-600 cursor-pointer p-0 can-hover:transition-colors"
                      >
                        <Link
                          href={`/san-pham/${product.slug}`}
                          className={cn(
                            "inline-block md:flex md:justify-between md:items-center",
                            "px-3 py-4",
                            "cursor-pointer"
                          )}
                        >
                          <div className="flex gap-3 items-start">
                            <div className="grow-0 shrink-0 overflow-clip w-[90px]">
                              <NextImage
                                src={product.imageUrl}
                                width={90}
                                height={90}
                                loading="lazy"
                                alt={`Ảnh của ${product.name}`}
                                className="aspect-square object-cover text-xs w-[90px]"
                                placeholder="empty"
                              />
                            </div>
                            <div className="grow">
                              <h3 className="line-clamp-1">{product.name}</h3>
                              <h5 className="font-semibold text-lg">
                                {product.price}
                              </h5>
                            </div>
                          </div>
                          <HeartOutlined />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Menu Toggle Button Sub-component
 */
function MenuToggle() {
  const timeoutSearch = useRef<NodeJS.Timeout>();
  const setCriteria = useStore(
    (state) => state.data.products.filters.setCriteria
  );
  const search: (word: string) => void = (word) => {
    setCriteria({ keyword: word });
  };

  return (
    <CustomDropdown
      Icon={MenuOutlined}
      badgeProps={{}}
      placement="bottomRight"
      trigger={["click"]}
      menu={{
        items: [
          {
            key: "search-bar",
            label: (
              <div
                className="-mx-4 -my-2 py-2 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <SearchBar
                  search={search}
                  router={router}
                  timeoutSearch={timeoutSearch}
                  isMobile
                  // onSearchSuccess={() => setOpenNavbar(false)}
                />
              </div>
            ),
            className: "sm:hidden",
          },
          ...menuLinks.map(([label, path]) => ({
            key: `link: ${path}`,
            label: (
              <li key={`link: ${path}`}>
                <Link
                  href={path}
                  className={cn(
                    "block py-2 px-4 w-full text-start text-gray-900 rounded hover:bg-gray-100 dark:text-white dark:hover:bg-gray-700 dark:hover:text-white dark:border-gray-700",
                    "lg:text-center lg:hover:bg-transparent lg:hover:text-blue-700 lg:p-0 lg:dark:hover:text-blue-500  lg:dark:hover:bg-transparent"
                  )}
                >
                  {label}
                </Link>
              </li>
            ),
          })),
        ],
      }}
      popupRender={(menu) => (
        <div className={`${style["mobile-dropdown-overlay"]}`}>{menu}</div>
      )}
      overlayClassName={cn(
        style["mobile-dropdown-container"],
        style.dropdownContainer
      )}
      className="lg:hidden"
    />
  );
}

function CustomDropdown(
  props: {
    Icon: typeof UserOutlined;
    badgeProps: Parameters<typeof Badge>[0];
  } & Parameters<typeof Dropdown>[0]
) {
  const { Icon, badgeProps, ...dropdownProps } = props;
  return (
    <Dropdown
      overlayStyle={{ zIndex: 30 }}
      trigger={["click"]}
      {...dropdownProps}
    >
      <div className=" border-gray-300 rounded-md lg:rounded-lg p-1 can-hover:hover:bg-slate-100 can-hover:cursor-pointer">
        <Badge
          {...badgeProps}
          size="small"
        >
          <Icon
            className="lg:transition duration-300 ease-in-out lg:hover:scale-110"
            style={{
              fontSize: 28,
              color: "gray",
            }}
          />
        </Badge>
      </div>
    </Dropdown>
  );
}

const menuLinks = [
  ["Trang chủ", "/"],
  ["Sản phẩm", "/san-pham"],
  ["Thương hiệu", "/thuong-hieu"],
  ["Liên hệ", "/lien-he"],
];

type CategoryAndId = WithId<Category & { children?: CategoryAndId[] }>;

type CartItemsDropdownProps = {
  noOfCartItemShow: number;
};
