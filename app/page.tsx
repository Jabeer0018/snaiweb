import { getAllModules } from "@/lib/content";
import tasks from "@/content/discovery.json";
import { Desk } from "@/components/home/Desk";
export default function Home() {
  const modules = getAllModules();
  return (
    <Desk
      lessons={modules.flatMap((m) =>
        m.topics.map((t) => ({
          href: "/notes/" + m.slug + "/" + t.slug,
          title: t.title,
          module: m.title.replace(/^C\d+\s*—\s*/, ""),
          description: t.description,
        })),
      )}
      tasks={tasks.map(({ id, title, minutes }) => ({ id, title, minutes }))}
    />
  );
}
