import {
  ConceptManifestoExperience,
  FoundersAndArcExperience,
  PracticalAndCtaExperience,
  SplitStoryShowcase,
} from "@/components/ExperienceSections";

export default function Home() {
  return (
    <main className="relative">
      <SplitStoryShowcase />
      <ConceptManifestoExperience />
      <FoundersAndArcExperience />
      <PracticalAndCtaExperience />
    </main>
  );
}
