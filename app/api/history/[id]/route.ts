import { db } from "@/db";
import { discussions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Parse the ID from params
    const discussionId = parseInt(params.id);

    if (isNaN(discussionId)) {
      return Response.json({ error: "Invalid Node ID" }, { status: 400 });
    }

    // 2. Fetch the discussion with nested messages
    // Using Relational Query API to fix the 'referencedTable' error
    const data = await db.query.discussions.findFirst({
      where: eq(discussions.id, discussionId),
      with: {
        messages: {
          // Explicitly ordering messages from oldest to newest
          // Using (m: any, { asc }: any) to bypass strict TypeScript errors
          orderBy: (m: any, { asc }: any) => [asc(m.id)],
        },
      },
    });

    // 3. Handle 404
    if (!data) {
      return Response.json({ error: "Neural Sequence not found" }, { status: 404 });
    }

    // 4. Return the structured data
    return Response.json(data);
    
  } catch (error: any) {
    console.error("Archive Retrieval Error:", error);
    return Response.json(
      { error: "Internal Server Error", details: error.message }, 
      { status: 500 }
    );
  }
}