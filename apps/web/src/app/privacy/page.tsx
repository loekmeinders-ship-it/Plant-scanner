import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Privacyverklaring - Plant-Identify",
};

export default function PrivacyPage(): React.ReactElement {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-4 py-8">
      <div className="flex flex-col gap-4">
        <Link href="/" className="self-start">
          <Logo size="sm" />
        </Link>
        <h1 className="text-2xl font-semibold text-gray-900">
          Privacyverklaring
        </h1>
        <p className="text-sm text-gray-500">Laatst bijgewerkt: juli 2026</p>
      </div>

      <div className="flex flex-col gap-6 text-sm leading-relaxed text-gray-700">
        <section className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <p className="font-medium">Let op — nog aan te vullen</p>
          <p>
            De velden hieronder gemarkeerd met <code>[…]</code> moeten nog
            worden ingevuld met de echte gegevens van de verantwoordelijke
            organisatie/persoon voordat deze verklaring rechtsgeldig
            gepubliceerd kan worden.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            1. Wie is verantwoordelijk voor je gegevens?
          </h2>
          <p>
            Plant-Identify wordt aangeboden door{" "}
            <strong>[naam onderneming/persoon]</strong>, gevestigd te{" "}
            <strong>[plaats]</strong>, ingeschreven bij de KvK onder nummer{" "}
            <strong>[KvK-nummer]</strong> (indien van toepassing). Voor vragen
            over deze verklaring of je gegevens kun je mailen naar{" "}
            <strong>[contact@voorbeeld.nl]</strong>.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            2. Welke gegevens verzamelen we?
          </h2>
          <ul className="list-disc pl-5">
            <li>
              <strong>Accountgegevens</strong>: e-mailadres en (gehasht)
              wachtwoord, plus de naam die je bij registratie opgeeft.
            </li>
            <li>
              <strong>Foto&apos;s van planten</strong> die je scant of
              toevoegt aan een diagnose, met bijbehorende herkenningsresultaten
              (soortnaam, betrouwbaarheidspercentage).
            </li>
            <li>
              <strong>Optionele gegevens</strong> die je zelf invoert: locatie,
              notities bij een plant, en de gekozen symptoomcategorie bij een
              diagnose.
            </li>
            <li>
              <strong>Technische gegevens</strong> die noodzakelijk zijn om de
              dienst te laten werken, zoals sessiecookies voor het inloggen.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            3. Waarom verwerken we deze gegevens?
          </h2>
          <p>
            We gebruiken je gegevens uitsluitend om de functionaliteit van
            Plant-Identify te leveren: plantherkenning, het bijhouden van je
            tuin, en het geven van verzorgingsadvies. De grondslag hiervoor is
            de uitvoering van de overeenkomst die ontstaat zodra je een account
            aanmaakt (art. 6 lid 1 sub b AVG). We gebruiken je gegevens niet
            voor advertenties, profilering of het delen met derden voor
            commerciële doeleinden.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            4. Met wie delen we gegevens?
          </h2>
          <p>
            Om de dienst te kunnen leveren, maken we gebruik van de volgende
            verwerkers:
          </p>
          <ul className="list-disc pl-5">
            <li>
              <strong>Supabase</strong> — database, authenticatie en opslag van
              foto&apos;s.
            </li>
            <li>
              <strong>Vercel</strong> — hosting van de applicatie.
            </li>
            <li>
              <strong>Pl@ntNet</strong> (my.plantnet.org) — ontvangt de foto
              die je scant om de plantensoort te herkennen. Pl@ntNet verwerkt
              deze foto alleen om een herkenningsresultaat terug te geven.
            </li>
          </ul>
          <p>
            Met deze partijen zijn (of worden) verwerkersovereenkomsten
            afgesloten. Sommige van deze partijen kunnen gegevens buiten de EU
            verwerken; in dat geval gebeurt dit op basis van de door hen
            geboden waarborgen (zoals EU-standaardcontractbepalingen).
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            5. Hoe lang bewaren we je gegevens?
          </h2>
          <p>
            We bewaren je gegevens zolang je een account hebt. Verwijder je je
            account via Instellingen, dan worden je profiel, planten, foto&apos;s
            en diagnoses direct en permanent verwijderd.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            6. Cookies
          </h2>
          <p>
            Plant-Identify gebruikt alleen functionele cookies die
            noodzakelijk zijn om je ingelogd te houden (via Supabase Auth). We
            gebruiken geen tracking-, marketing- of analytische cookies.
            Omdat deze cookies strikt noodzakelijk zijn voor de werking van de
            dienst, is hiervoor geen aparte toestemming vereist.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            7. Beveiliging
          </h2>
          <p>
            We beveiligen je gegevens met toegangscontrole op databaseniveau
            (Row Level Security): je kunt alleen je eigen gegevens inzien en
            bewerken. Wachtwoorden worden gehasht opgeslagen en al het
            verkeer verloopt via een versleutelde (HTTPS) verbinding.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            8. Jouw rechten
          </h2>
          <p>Onder de AVG heb je het recht op:</p>
          <ul className="list-disc pl-5">
            <li>Inzage in de gegevens die we van je hebben.</li>
            <li>Rectificatie van onjuiste gegevens.</li>
            <li>
              Verwijdering van je gegevens (rechtstreeks via Instellingen →
              Account verwijderen).
            </li>
            <li>Beperking van de verwerking en bezwaar tegen verwerking.</li>
            <li>Overdraagbaarheid van je gegevens (dataportabiliteit).</li>
          </ul>
          <p>
            Je kunt hiervoor contact opnemen via{" "}
            <strong>[contact@voorbeeld.nl]</strong>. Je hebt ook het recht om
            een klacht in te dienen bij de Autoriteit Persoonsgegevens.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-gray-900">
            9. Wijzigingen
          </h2>
          <p>
            We kunnen deze privacyverklaring aanpassen. De meest actuele
            versie staat altijd op deze pagina.
          </p>
        </section>
      </div>

      <p className="text-sm text-gray-500">
        Zie ook onze{" "}
        <Link
          href="/voorwaarden"
          className="font-medium text-primary-700 underline underline-offset-2"
        >
          gebruiksvoorwaarden
        </Link>
        .
      </p>
    </main>
  );
}
