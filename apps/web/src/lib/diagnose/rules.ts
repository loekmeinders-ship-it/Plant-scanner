// Rule-based diagnosis advice (V1). No AI call: each symptom category maps
// to a fixed, hand-written piece of advice. Extending this later just
// means adding another entry to SYMPTOM_OPTIONS.

export type SymptomCategory =
  | "bruine_vlekken"
  | "gele_bladeren"
  | "verwelking"
  | "plagen"
  | "schimmel"
  | "bladval";

export interface SymptomOption {
  value: SymptomCategory;
  label: string;
  advice: string;
}

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    value: "bruine_vlekken",
    label: "Bruine vlekken",
    advice:
      "Bruine vlekken wijzen vaak op een schimmelinfectie of zonnebrand. Verwijder aangetaste bladeren, zorg voor voldoende luchtcirculatie en vermijd water op de bladeren. Blijft het probleem aanhouden, overweeg dan een fungicide.",
  },
  {
    value: "gele_bladeren",
    label: "Gele bladeren",
    advice:
      "Gele bladeren duiden meestal op overwatering, een tekort aan voedingsstoffen of te weinig licht. Controleer of de grond niet te nat is en pas je gietschema aan; geef de plant zo nodig een gebalanceerde meststof.",
  },
  {
    value: "verwelking",
    label: "Verwelking",
    advice:
      "Verwelking komt vaak door te weinig of juist te veel water, of door wortelrot. Controleer de vochtigheid van de grond: is deze kurkdroog, geef water; is deze drijfnat, laat de grond eerst opdrogen en controleer de wortels op rot.",
  },
  {
    value: "plagen",
    label: "Plagen (insecten/mijten)",
    advice:
      "Bekijk de plant goed op bladluizen, spint of andere insecten, vaak aan de onderkant van de bladeren. Spoel de plant af met water en gebruik zo nodig insecticidezeep. Isoleer de plant van andere planten om verspreiding te voorkomen.",
  },
  {
    value: "schimmel",
    label: "Schimmel of meeldauw",
    advice:
      "Een witte of grijze waas op de bladeren wijst op meeldauw. Verbeter de luchtcirculatie, vermijd bladeren nat maken bij het gieten en verwijder ernstig aangetaste bladeren. Bij aanhoudende problemen kan een schimmelbestrijdingsmiddel helpen.",
  },
  {
    value: "bladval",
    label: "Bladval",
    advice:
      "Bladval is vaak een reactie op stress, zoals een plotselinge verandering in licht, temperatuur of tocht. Geef de plant een vaste, stabiele plek en controleer het water- en voedingsschema.",
  },
];

export function getAdviceForCategory(category: string): SymptomOption | null {
  return SYMPTOM_OPTIONS.find((option) => option.value === category) ?? null;
}
