import { CartProvider } from "@/context/CartContext";
import { StoreProvider } from "@/context/StoreContext";
import { storeConfig } from "@/data/store";
import { themeCss } from "@/lib/theme";
import { Menu } from "./Menu";

/** Página da loja: tema + dados + sacola + cardápio */
export function StorePage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(storeConfig) }} />
      <StoreProvider>
        <CartProvider>
          <Menu />
        </CartProvider>
      </StoreProvider>
    </>
  );
}
