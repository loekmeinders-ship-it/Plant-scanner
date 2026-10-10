import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const STORAGE_SUBFOLDERS = ["plants", "diagnoses"];

/** Best-effort cleanup of a user's uploaded photos before deleting them. */
async function deleteUserStorageFiles(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
): Promise<void> {
  for (const subfolder of STORAGE_SUBFOLDERS) {
    const { data: files } = await admin.storage
      .from("plant-photos")
      .list(`${userId}/${subfolder}`);
    if (files && files.length > 0) {
      const paths = files.map((file) => `${userId}/${subfolder}/${file.name}`);
      await admin.storage.from("plant-photos").remove(paths);
    }
  }
}

export async function DELETE(): Promise<NextResponse> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
    }

    const admin = createAdminClient();

    try {
      await deleteUserStorageFiles(admin, user.id);
    } catch {
      // Storage cleanup is best-effort; it should never block account
      // deletion itself.
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) {
      return NextResponse.json(
        { error: "Account kon niet worden verwijderd. Probeer het opnieuw." },
        { status: 502 },
      );
    }

    await supabase.auth.signOut();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Netwerkfout. Probeer het opnieuw." },
      { status: 502 },
    );
  }
}
