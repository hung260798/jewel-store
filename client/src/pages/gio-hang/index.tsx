import { API_URL } from "@/constants/URLS";
import useStore from "@/hooks/store";
import { appendDomain, cn } from "@/utils/string";
import { Product } from "@/types";
import { CartItem } from "@/types/entityTypes";
import {
  ArrowRightOutlined,
  DeleteOutlined,
  LockOutlined,
  MinusOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { Affix, Card, Checkbox, message } from "antd";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import style2 from "./style2.module.css";
import styles from "./styles.module.css";

export default function CartPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const router = useRouter();
  const [checkedItems, setCheckedItems] = useState<CartItem[]>([]);

  const removeCheck = (item: CartItem) => {
    const newItems = checkedItems.filter(
      (x) => x.product._id !== item.product._id
    );
    setCheckedItems(newItems);
  };

  const items = useStore((s) => s.data.cart.items.all);
  const add = useStore((s) => s.data.cart.actions.add);
  const remove = useStore((s) => s.data.cart.actions.remove);
  const setItemsCheckout = useStore(
    (s) => s.data.cart.actions.setItemsCheckout
  );
  const cartItems = items;
  const increase = (product: Product) => add({ product, quantity: 1 });
  const decrease = (product: Product) => add({ product, quantity: -1 });

  const isAllSelected = checkedItems.length === items.length;
  const isPartiallySelected = checkedItems.length > 0 && !isAllSelected;
  const total = checkedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const handleCheckout = () => {
    if (checkedItems.length) {
      setItemsCheckout(checkedItems);
      router.push("/checkout");
    } else {
      message.error(
        {
          content: "Vui lòng chọn sản phẩm để thanh toán!",
          style: {
            marginTop: 130,
          },
        },
        1.5
      );
    }
    return;
  };

  return (
    <main className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroIcon}>
          <ShoppingCartOutlined />
        </div>
        <div>
          <p>ĐƠN HÀNG CỦA BẠN</p>
          <h1>Giỏ hàng</h1>
          <span>
            {user?._id
              ? "Kiểm tra sản phẩm và sẵn sàng thanh toán."
              : "Đăng nhập để xem và quản lý giỏ hàng của bạn."}
          </span>
        </div>
      </div>
      {user && (
        <section className={styles.cartContent}>
          {items.length > 0 ? (
            <section className={style2.cartList}>
              <div className={style2.listHeading}>
                <div>
                  <p className={style2.eyebrow}>GIỎ HÀNG CỦA BẠN</p>
                  <h2>Danh sách sản phẩm</h2>
                  <span>{items.length} sản phẩm đang chờ bạn</span>
                </div>
                <div className={style2.selectAll}>
                  <Checkbox
                    checked={isAllSelected}
                    indeterminate={isPartiallySelected}
                    onChange={(info) =>
                      setCheckedItems?.(info.target.checked ? items : [])
                    }
                  >
                    Chọn tất cả
                  </Checkbox>
                </div>
              </div>

              <div className={style2.tableHeader}>
                <span></span>
                <span>Sản phẩm</span>
                <span>Đơn giá</span>
                <span>Số lượng</span>
                <span>Thành tiền</span>
                <span></span>
              </div>
              <div className={style2.items}>
                {items.map((item) => {
                  const isSelected = checkedItems.some(
                    (elem) => elem.product._id === item.product._id
                  );
                  const lineTotal = item.product.price * item.quantity;
                  const updateSelection = (selected: boolean) => {
                    const newItems = selected
                      ? [
                          ...checkedItems.filter(
                            (elem) => elem.product._id !== item.product._id
                          ),
                          item,
                        ]
                      : checkedItems.filter(
                          (elem) => elem.product._id !== item.product._id
                        );
                    setCheckedItems(newItems);
                  };
                  return (
                    <article
                      className={`${style2.item} ${isSelected ? style2.itemSelected : ""}`}
                      key={`${item.product._id}`}
                    >
                      <div className={style2.checkboxCell}>
                        <Checkbox
                          checked={isSelected}
                          onChange={(event) =>
                            updateSelection(event.target.checked)
                          }
                        />
                      </div>
                      <Link
                        href={`/san-pham/${item.product.slug || item.product._id}`}
                        className={style2.product}
                      >
                        <Image
                          width={160}
                          height={160}
                          src={appendDomain(
                            item.product.imageUrl || "",
                            API_URL
                          )}
                          alt={item.product.name}
                          className={cn(
                            style2.productImage,
                            "text-xs line-clamp-2"
                          )}
                        />
                        <div>
                          <h3>{item.product.name}</h3>
                          <span>Xem chi tiết sản phẩm</span>
                        </div>
                      </Link>
                      <div
                        className={style2.price}
                        data-label="Đơn giá"
                      >
                        {item.product.price.toLocaleString("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        })}
                      </div>
                      <div
                        className={style2.quantity}
                        data-label="Số lượng"
                      >
                        <button
                          type="button"
                          aria-label="Giảm số lượng"
                          onClick={() => decrease(item.product)}
                        >
                          <MinusOutlined />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Tăng số lượng"
                          onClick={() => increase(item.product)}
                        >
                          <PlusOutlined />
                        </button>
                      </div>
                      <strong
                        className={style2.total}
                        data-label="Thành tiền"
                      >
                        {lineTotal.toLocaleString("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        })}
                      </strong>
                      <button
                        type="button"
                        className={style2.removeButton}
                        aria-label={`Xóa ${item.product.name} khỏi giỏ hàng`}
                        onClick={() => {
                          remove(item.product._id);
                          removeCheck(item);
                          updateSelection(false);
                        }}
                      >
                        <DeleteOutlined />
                        <span className={style2.removeLabel}>Xóa</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : (
            <div className={style2.emptyCart}>
              <Image
                src={`/empty_product_line.png`}
                width={200}
                height={200}
                alt="Empty cart"
                className={style2.emptyImage}
              />
              <h2>Giỏ hàng của bạn đang trống</h2>
              <p>Khám phá những sản phẩm phù hợp với bạn ngay hôm nay.</p>
              <button
                type="button"
                className={style2.emptyButton}
                onClick={() => {
                  router.push("/san-pham");
                }}
              >
                Tiếp tục mua sắm
              </button>
            </div>
          )}
          <Affix
            offsetBottom={5}
            className={`${cartItems.length ? "visible" : "invisible"}`}
          >
            <Card
              type="inner"
              className={styles.summaryCard}
              variant="borderless"
            >
              <div className={styles.summary}>
                <div className={styles.summarySelect}>
                  <Checkbox
                    checked={checkedItems.length === cartItems.length}
                    indeterminate={
                      checkedItems.length > 0 &&
                      checkedItems.length < cartItems.length
                    }
                    onChange={(info) => {
                      if (info.target.checked) {
                        setCheckedItems?.(cartItems);
                      } else {
                        setCheckedItems?.([]);
                      }
                      return;
                    }}
                  >
                    Chọn tất cả
                  </Checkbox>
                </div>
                <div className={styles.summaryCount}>
                  <div>
                    <span>Đã chọn</span>
                    <strong>{checkedItems.length} sản phẩm</strong>
                  </div>
                </div>
                <div className={styles.summaryTotal}>
                  <span>Tổng thanh toán</span>
                  <strong>
                    {total.toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    })}
                  </strong>
                </div>
                <div className={styles.summaryActions}>
                  <button
                    type="button"
                    className={`${styles.checkoutButton} ${
                      checkedItems.length ? "" : styles.checkoutButtonDisabled
                    }`}
                    onClick={handleCheckout}
                    disabled={checkedItems.length === 0}
                  >
                    Đặt hàng <ArrowRightOutlined />
                  </button>
                  <button
                    type="button"
                    className={styles.continueButton}
                    onClick={() => {
                      router.push("/san-pham");
                    }}
                  >
                    Tiếp tục mua sắm
                  </button>
                </div>
              </div>
            </Card>
          </Affix>
        </section>
      )}
      {!user && (
        <section className={styles.loginPrompt}>
          <div className={styles.promptIcon}>
            <LockOutlined />
          </div>
          <h2>Đăng nhập để tiếp tục</h2>
          <p>Giỏ hàng sẽ được đồng bộ để bạn có thể mua sắm thuận tiện hơn.</p>
          <Link href="/dang-nhap">
            Đăng nhập <ArrowRightOutlined />
          </Link>
        </section>
      )}
    </main>
  );
}
