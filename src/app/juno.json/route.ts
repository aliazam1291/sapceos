import { knowledge } from "@/content/juno-things";

/** What Juno knows by name, fetched once when she is first opened. */
export const dynamic = "force-static";

export const GET = () => Response.json(knowledge());
