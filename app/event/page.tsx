import { Details, Journey } from "@/components/Sections";

export default function Event() {
  return (
    <main className="pt-20">
      <div className="mx-auto max-w-6xl px-6 pt-12">
        <h1 className="text-5xl font-bold text-ink dark:text-white">About the event</h1>
        <p className="mt-4 max-w-2xl text-muted dark:text-zinc-300">
          A two-day inter-college business simulation competition for teams of four, organised by
          GWD | VJIT. Terms will be published when provided.
        </p>
      </div>
      <Details />
      <Journey />
    </main>
  );
}
