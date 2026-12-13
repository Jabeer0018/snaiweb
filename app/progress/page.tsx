import { getAllModules } from "@/lib/content";
import { Roadmap } from "@/components/home/Desk";
export default function Progress() {
  return (
    <Roadmap
      modules={getAllModules().map((m) => ({
        title: m.title,
        href: "/notes/" + m.slug,
        lessons: m.topics.map((t) => ({
          href: "/notes/" + m.slug + "/" + t.slug,
          title: t.title,
        })),
      }))}
    />
  );
}
