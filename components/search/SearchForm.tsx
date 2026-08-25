export function SearchForm({
  defaultValue = "",
  size = "md",
}: {
  defaultValue?: string;
  size?: "md" | "lg";
}) {
  return (
    <form action="/search" className="flex w-full gap-2">
      <label className="sr-only" htmlFor="site-search">
        Search the How to Fish game
      </label>
      <input
        id="site-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search the How to Fish game..."
        className={`w-full rounded-xl border border-line bg-paper px-4 text-ink outline-none ring-teal focus:ring-2 ${
          size === "lg" ? "py-3 text-lg" : "py-2.5"
        }`}
      />
      <button
        type="submit"
        className="rounded-xl bg-teal px-4 font-medium text-white hover:bg-teal-deep"
      >
        Search
      </button>
    </form>
  );
}
