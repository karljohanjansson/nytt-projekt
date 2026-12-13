# BSA Safety AB

Webbplats för **BSA Safety AB**, ett certifierat brandskyddsföretag med bas i Göteborg som hjälper företag och fastigheter i hela Sverige med brandlarm, kökssläcksystem, rökluckor, brandtätning, brandposter, brandsläckare, utrymning, SBA och utbildning.

Byggd med Vite, vanilla JavaScript och handskriven CSS med gemensam header och footer via `src/partials/`.

## Sidor

- `index.html` – startsida med tjänster, arbetssätt, utbildningar, vanliga frågor och certifieringar
- `tjanster.html` – brandlarm, kökssläcksystem, rökluckor, brandtätning, brandposter, brandsläckare, utrymning samt SBA & service
- `utbildning.html` – kurser och utbildningsupplägg
- `lar-dig-om-brandskydd.html` – informationsbank, lagar/standarder och ordlista
- `om-bsa.html` – företaget, värderingar, certifieringar och bildgalleri
- `kontakt.html` – kontaktuppgifter, nyckelpersoner och kontaktformulär
- `kvalitetspolicy.html`, `miljopolicy.html`, `arbetsmiljopolicy.html`, `integritetspolicy.html` – policys

## Kom igång

```bash
npm install
npm run dev
```

Bygg för produktion med `npm run build`. Resultatet hamnar i `dist/`.

Kontaktformuläret valideras på klientsidan och visar ett bekräftelseläge lokalt – koppla det till ett formulär-API eller en e-posttjänst innan produktionssättning.

## Permanent förhandsvisning

Förhandsvisningen körs på port 5174 via en systemd-användartjänst:

```bash
systemctl --user status bsa-safety-preview.service
systemctl --user restart bsa-safety-preview.service
journalctl --user -u bsa-safety-preview.service -f
```
