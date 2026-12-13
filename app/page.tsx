import { getAllModules } from "@/lib/content";
import StudioHome from "@/components/home/StudioHome";
import "@/styles/studio.css";

export default function Home() {
  const modules = getAllModules();
  const lessons = modules.flatMap((m) =>
    m.topics.map((t) => ({
      href: "/notes/" + m.slug + "/" + t.slug,
      title: t.title,
      module: m.title.replace(/^C\d+\s*—\s*/, ""),
    })),
  );
  return (
    <StudioHome
      lessons={lessons}
      topics={Object.fromEntries(
        modules.map((m) => [
          m.title.split(" ")[0],
          m.title.replace(/^C\d+\s*—\s*/, ""),
        ]),
      )}
    />
  );
}
