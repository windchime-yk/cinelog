import { type VNode } from "preact";
import { Heading } from "~/components/atoms/Heading.tsx";
import { SearchField } from "~/components/organisms/Input.tsx";
import { Layout } from "~/components/organisms/Layout.tsx";
import { MovieCardList } from "~/components/organisms/MovieCardList.tsx";
import type { PickMovie } from "~/db/model.ts";

interface SearchProps {
  logged: boolean;
  title: string;
  movies: Array<PickMovie>;
  /** 検索文字列。検索していない場合はnull */
  search: string | null;
}

export const Search = ({
  logged,
  title,
  movies,
  search,
}: SearchProps): VNode => {
  const showContent = () => {
    if (!search) {
      return (
        <span class="block mt-5">
          検索されていないため表示するものがありません
        </span>
      );
    } else if (movies.length === 0) {
      return (
        <span class="block mt-5">該当する検索結果はありませんでした。</span>
      );
    } else {
      return <MovieCardList movies={movies} />;
    }
  };

  return (
    <Layout logged={logged}>
      <section>
        <Heading level={2}>{title}</Heading>
        <form action="/search" method="post">
          <SearchField value={search ?? ""} />
        </form>
      </section>
      <section class="mt-12">
        <Heading level={2}>検索結果</Heading>
        {showContent()}
      </section>
    </Layout>
  );
};
