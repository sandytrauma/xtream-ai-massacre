import { db } from "@/db";
import { discussions } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const data = await db.query.discussions.findMany({
      with: {
        messages: {
          orderBy: (m: any, { asc }: any) => [asc(m.id)],
        },
      },
      orderBy: [desc(discussions.id)],
    });
    return Response.json(data);
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}