import { getAllModules, getModuleKnowledgeChecks } from "@/lib/content";

export function generateStaticParams() {
  return getAllModules().filter(m => m.order > 0).map(m => ({ module: m.slug }));
}
export const dynamicParams = false;
export const dynamic = "force-static";

export async function GET(_request: Request, context: { params: Promise<{ module: string }> }) {
  const slug = (await context.params).module;
  const course = getAllModules().find(m => m.slug === slug);
  if (!course) return Response.json({error:"Unknown module"}, {status:404});
  const questions = getModuleKnowledgeChecks(course.slug);
  return Response.json({ title: course.title, questions });
}
