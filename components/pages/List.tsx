import { type VNode } from "preact";
import { Heading } from "~/components/atoms/Heading.tsx";
import { Layout } from "~/components/organisms/Layout.tsx";
import { MovieCardList } from "~/components/organisms/MovieCardList.tsx";
import type { PickMovie } from "~/db/model.ts";

interface ListProps {
  logged: boolean;
  movies: Array<PickMovie>;
}

export const List = ({ logged, movies }: ListProps): VNode => (
  <Layout logged={logged}>
    <section>
      <Heading level={2}>すべての鑑賞作品</Heading>
      {movies.length ? (
        <MovieCardList movies={movies} />
      ) : (
        <p>データ取得失敗により表示するものがありません</p>
      )}
    </section>
  </Layout>
);
