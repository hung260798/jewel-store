import Footer from "@/components/PageSections/Footer/Footer";
import Navbar from "@/components/PageSections/Navbar/Navbar";
import LoadingBar from "@/components/Placeholders/Loading/BarLoading";
import useStore from "@/hooks/store";
import useAxiosAuth from "@/libraries/axiosAuth";
import { axiosAuth } from "@/libraries/axiosConfig";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import type { AppProps } from "next/app";
import { useEffect } from "react";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60_000 } },
});

// TypeScript only:
// declare global {
//   interface Window {
//     __TANSTACK_QUERY_CLIENT__: import("@tanstack/query-core").QueryClient;
//   }
// }

function QueryProvider({ children }: { children: React.ReactNode }) {
  // useEffect(() => {
  //   window.__TANSTACK_QUERY_CLIENT__ = queryClient;
  // }, []);
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

const EffectRunner = () => {
  const { data: session } = useSession();
  const setCartInfo = useStore((state) => state.data.cart.actions.setInfo);
  const setCartItems = useStore((state) => state.data.cart.actions.setItems);

  useEffect(() => {
    if (!session?.carts) {
      return;
    }
    const cart = session.carts;
    setCartInfo({
      customerId: session?.carts.customerId,
      cartId: session?.carts._id,
    });
    setCartItems(cart.products);
  }, [session, setCartInfo, setCartItems]);

  useAxiosAuth(axiosAuth);
  return null;
};

export default function AppWrapper({
  Component,
  pageProps,
}: Pick<AppProps, "Component" | "pageProps">) {
  const globalLoading = useStore((s) => s.ui.loading.loading);

  return (
    <>
      <QueryProvider>
        <main className="flex flex-col min-h-screen items-center">
          <Navbar />
          <section className="grow w-full">
            <Component {...pageProps} />
          </section>
          <Footer />
          <EffectRunner />
        </main>
        {/* {globalLoading && <LoadingBar isVisible={globalLoading} />} */}
        <LoadingBar isVisible={globalLoading} />
      </QueryProvider>
    </>
  );
}
