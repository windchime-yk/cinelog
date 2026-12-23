import { type VNode } from "preact";
import { Button } from "~/components/atoms/Button.tsx";
import { Heading } from "~/components/atoms/Heading.tsx";
import { Input } from "~/components/organisms/Input.tsx";
import { Layout } from "~/components/organisms/Layout.tsx";

interface LoginProps {
  logged: boolean;
  title: string;
}

export const Login = ({ logged, title }: LoginProps): VNode => (
  <Layout logged={logged}>
    <section>
      <Heading level={2}>{title}</Heading>
      <form action="/auth" method="post">
        <fieldset className="flex flex-col md:flex-row gap-5">
          <Input
            className="w-3/5 md:w-auto"
            rounded="both"
            label="ユーザー名"
            name="username"
          />
          <Input
            className="w-3/5 md:w-auto"
            rounded="both"
            type="password"
            label="パスワード"
            name="password"
          />
        </fieldset>
        <Button className="block rounded-lg mt-5" type="submit">
          ログイン
        </Button>
      </form>
    </section>
  </Layout>
);
