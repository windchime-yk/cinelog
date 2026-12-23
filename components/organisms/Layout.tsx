import { type ComponentChildren, type VNode } from "preact";
import { Header } from "~/components/organisms/Header.tsx";
import { Main } from "~/components/organisms/Main.tsx";
import { Footer } from "~/components/organisms/Footer.tsx";

interface LayoutProps {
  /** ログイン済みか */
  logged: boolean;
  // 条件付きレンダリングの結果を受け取れるよう、VNode以外も許容する
  children: ComponentChildren;
}

export const Layout = ({ logged, children }: LayoutProps): VNode => (
  <div
    class="min-h-screen grid bg-gray-50 dark:bg-gray-900 dark:text-white"
    style={{
      gridTemplateRows: "auto 1fr auto",
    }}
  >
    <Header logged={logged} />
    <Main>{children}</Main>
    <Footer />
  </div>
);
