import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  if (secret !== process.env.DRUPAL_REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  const slug = request.nextUrl.searchParams.get("slug") || "/";
  revalidatePath(slug);
  revalidatePath("/");

  return NextResponse.json({ revalidated: true, slug });
}
