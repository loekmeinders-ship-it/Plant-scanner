import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Gebruiksvoorwaarden - Plant-Identify",
};

export default function VoorwaardenPage(): React.ReactElement {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-4 py-8">
      <div className="flex flex-col gap-4">
        <Link href="/" className="self-start">
          <Logo size="sm" />
        </Link>
        <h1 className="text-2xl font-semibold text-gray-900">
          Gebruiksvoorwaarden
        </h1>
        <p className="text-sm text-gray-500">Laatst bijgewerkt: juli 2026</p>
      </div>

      <div className="flex flex-col gap-6 text-sm leading-relaxed text-gray-700">
        <section className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <p className="font-medium">Let op — nog aan te vullen</p>
          <p>
            De velden hieronder gemarkeerd met <code>[…]</code> moeten nog
            worden ingevuld voordat deze voorwaarden rechtsgeldig
            gepubliceerd kunnen worden.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            1. Wie we zijn
          </h2>
          <p>
            Plant-Identify wordt aangeboden door{" "}
            <strong>[naam onderneming/persoon]</strong>. Door een account aan
            te maken en de dienst te gebruiken, ga je akkoord met deze
            voorwaarden en met onze{" "}
            <Link
              href="/privacy"
              className="font-medium text-primary-700 underline underline-offset-2"
            >
              privacyverklaring
            </Link>
            .
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            2. Wat de dienst doet
          </h2>
          <p>
            Plant-Identify helpt je planten herkennen (via de externe dienst
            Pl@ntNet), je eigen tuin bij te houden en geeft algemeen,
            regelgebaseerd advies bij veelvoorkomende plantproblemen.
          </p>
        </section>

        <section className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h2 className="text-lg font-semibold text-gray-900">
            3. Geen professioneel advies — belangrijke disclaimer
          </h2>
          <p>
            Herkenningsresultaten van Pl@ntNet en het advies onder
            &quot;Diagnose&quot; zijn <strong>algemene, geautomatiseerde
            indicaties</strong> en vervangen geen professioneel advies van een
            hovenier, plantenziektekundige of andere deskundige. Plantensoorten
            kunnen verkeerd herkend worden en het diagnose-advies is
            regelgebaseerd (geen AI-analyse van jouw specifieke foto). Ga bij
            twijfel — zeker bij plantensoorten die verward kunnen worden met
            giftige of schadelijke soorten — nooit alleen af op deze app.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            4. Jouw account
          </h2>
          <p>
            Je bent zelf verantwoordelijk voor het geheimhouden van je
            inloggegevens en voor alle activiteit onder je account. Je kunt je
            account op elk moment zelf verwijderen via Instellingen.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            5. Redelijk gebruik
          </h2>
          <p>
            De plantherkenning maakt gebruik van een gedeelde, gratis
            aanvraaglimiet bij Pl@ntNet. Om misbruik te voorkomen geldt een
            maximum aantal scans per gebruiker per dag. Geautomatiseerd of
            excessief gebruik dat de dienst voor andere gebruikers verstoort,
            is niet toegestaan.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            6. Aansprakelijkheid
          </h2>
          <p>
            De dienst wordt geleverd &quot;zoals deze is&quot;, zonder
            garanties over juistheid van herkenningsresultaten of advies. Voor
            zover wettelijk toegestaan is <strong>[naam
            onderneming/persoon]</strong> niet aansprakelijk voor schade die
            voortvloeit uit het gebruik van de dienst of het opvolgen van
            gegeven advies.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            7. Wijzigingen
          </h2>
          <p>
            We kunnen deze voorwaarden aanpassen. De meest actuele versie
            staat altijd op deze pagina.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            8. Toepasselijk recht
          </h2>
          <p>
            Op deze voorwaarden is Nederlands recht van toepassing. Vragen?
            Mail <strong>[contact@voorbeeld.nl]</strong>.
          </p>
        </section>
      </div>
    </main>
  );
}
