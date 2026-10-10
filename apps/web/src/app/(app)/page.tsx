import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single()
    : { data: null };

  const { count: plantCount } = user
    ? await supabase
        .from("plants")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("saved", true)
    : { count: null };

  const displayName = profile?.display_name ?? user?.email ?? "";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-primary-700">
          Welkom, {displayName}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {plantCount && plantCount > 0
            ? `Je hebt ${plantCount} ${plantCount === 1 ? "plant" : "planten"} in je tuin.`
            : "Je tuin is nog leeg — scan je eerste plant."}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <QuickAction
          href="/scan"
          title="Plant scannen"
          description="Herken een plant met je camera of een foto."
        />
        <QuickAction
          href="/mijn-tuin"
          title="Mijn Tuin"
          description="Bekijk je opgeslagen planten en scangeschiedenis."
        />
        <QuickAction
          href="/diagnose"
          title="Diagnose"
          description="Krijg advies bij bruine vlekken, plagen en meer."
        />
      </div>
    </main>
  );
}

function QuickAction({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}): React.ReactElement {
  return (
    <Link
      href={href}
      className="rounded-lg border border-gray-200 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50"
    >
      <p className="font-medium text-gray-900">{title}</p>
      <p className="text-sm text-gray-500">{description}</p>
    </Link>
  );
}
