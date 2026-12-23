import { type VNode } from "preact";
import { Heading } from "~/components/atoms/Heading.tsx";
import { Layout } from "~/components/organisms/Layout.tsx";

interface NotFoundProps {
  logged: boolean;
  title: string;
}

export const NotFound = ({ logged, title }: NotFoundProps): VNode => (
  <Layout logged={logged}>
    <section>
      <Heading level={2}>{title}</Heading>
      <p>
        存在しない画面にアクセスしています。<a href="/">TOP画面</a>
        に移動してください。
      </p>
    </section>
  </Layout>
);
