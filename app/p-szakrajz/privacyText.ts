import type { PrivacyMeta } from '../components/privacy/PrivacyNotice';

// P-Szakrajz privacy notice (hu), shown at /p-szakrajz/adatvedelem; the Google Play listing links here.
// Every statement is read from the app's code: pohi99999/P-szakrajz main @ 6fc05b4 (2026-11-12).
// The source lines are listed in the PR description. The data controller block is copied verbatim from
// app/p-search/privacyText.ts (owner decision, Telegram 15139: the same controller as P-Search).
// The app's own UI is Hungarian only, so there is no English page yet.
//
// 1.1 (2026-12-02): Vercel Web Analytics switched on (Péter GO, Telegram 19537/19539), so section 2 no longer says
// "no analytics", new section 3/A, the Vercel row in 6 and a bullet in 7. Sources of every new statement:
//  - what the app hands to the analytics: pohi99999/P-szakrajz main @ 9fa5074, frontend/src/lib/analytics-events.ts
//    (3 events, whitelisted keys, path-only URL via stripQueryBeforeSend) and components/analytics/WebAnalytics.tsx;
//  - what the live script does and sends: https://p-szakrajz.vercel.app/ee94f0bc5df7cdc9/script.js (read 2026-12-02: no cookie,
//    sessionStorage or IndexedDB code; localStorage only under __va_attribution on identify, which the app never calls),
//    and the request bodies recorded in a real browser (POST .../view and .../event; fields o, sv, sdkn, sdkv, dp, r, en, ed);
//  - the 24 hour hash, the stored data points and "no cross-site identifier": Vercel docs "Privacy and Compliance"
//    (vercel.com/docs/analytics/privacy-policy, last updated 2026-06-26);
//  - the retention: Vercel docs "Limits and pricing for Web Analytics" (vercel.com/docs/analytics/limits-and-pricing, last updated
//    2026-08-25, read by Aura 2026-12-02): the Reporting Window of a Pro team is 12 months, "the length of time that your analytics
//    data is guaranteed to be stored and viewable", and "Vercel may store your data for longer periods". The team is on Pro (without
//    the Plus add-on): the dashboard shows "Pro" and "12 months viewable history". So the notice says "at least 12 months, and
//    possibly longer"; if the plan changes, this line changes with it. The docs overview (vercel.com/docs/analytics, last updated
//    2026-08-11) also says Web Analytics "only stores anonymized data and does not use cookies";
//  - legal basis (legitimate interest, GDPR Art. 6(1)(f)): owner decision, Telegram 19539;
//  - the Android app shows the same web app: twa/README.md in the P-szakrajz repo (host p-szakrajz.vercel.app).
// The evidence file is linked in the PR description.

export const PSZAKRAJZ_PRIVACY_META: PrivacyMeta = {
  // 1.1: effective on the day the analytics notice goes live (2026-12-02, owner decision Telegram 19537). If the merge
  // lands on another day, the date moves to the deploy day. 1.0 was effective 2026-11-12 (Telegram 15139).
  effective: { hu: '2026. december 2.', en: 'December 2, 2026' },
  version: '1.1',
};

export const PSZAKRAJZ_PRIVACY = {
  title: 'P-Szakrajz: adatvédelmi tájékoztató',
  body: [
    'Ez a tájékoztató a P-Szakrajz alkalmazásra vonatkozik: a böngészőben futó változatra és a Google Playről telepíthető Android-alkalmazásra (csomagnév: `hu.pohanka.pszakrajz`). Leírja, milyen adat kerül ki az Ön készülékéről, hová, mi történik vele, és mi marad a készülékén.',
    '',
    '## 1. Az adatkezelő',
    '',
    '- **Név:** Pohánka József Péter (magánszemély, az alkalmazás fejlesztője)',
    '- **Kapcsolat:** peterpohankapersonal@gmail.com · +36 30 429 1227',
    '- **Postacím:** 8900 Zalaegerszeg, Berek utca 38.',
    '',
    '## 2. Röviden',
    '',
    '- Az alkalmazás nem kér regisztrációt vagy belépést, felhasználói fiókot nem kezel.',
    '- Sütit és hirdetési követőt nem használ.',
    '- A használat összesített méréséhez sütik nélküli látogatottsági statisztikát használ (Vercel Web Analytics), amely személyes adatot nem tartalmaz (lásd a 3/A. pontot).',
    '- A mentett projektjei és a beállításai az Ön készülékén maradnak.',
    '- A 3. pontban leírt adatok (fotó, méretek, árajánlat adatai) csak akkor mennek ki a készülékről, ha Ön elindít egy funkciót: skicc-felismerés, árkalkuláció, rajz (DXF) vagy árajánlat (PDF) készítése, illetve a Pro előfizetés ellenőrzése.',
    '',
    '## 3. Milyen adat hová kerül',
    '',
    '| Funkció | Mit küld az alkalmazás | Hová | Mi történik vele |',
    '|---|---|---|---|',
    '| Skicc-felismerés | a feltöltött fotó vagy rajz | a webes alkalmazás szerverén (Vercel) át a Google Gemini API-hoz | a modell kiolvassa a méreteket, a bútor megnevezését és az ajtók számát; a szerverünk a képet nem menti el |',
    '| Árkalkuláció, szabásjegyzék | a bútor méretei, típusa, anyaga, vasalata és a Beállításokban megadott díjtételek | a P-Szakrajz számítómotorja (Render) | a motor kiszámolja és visszaküldi az eredményt |',
    '| Rajz (DXF) | a fentiek, és ha megadta, a műhely neve a rajz címblokkjába | a számítómotor | a motor fájlként elkészíti, és a szerveren tárolja (lásd a 7. pontot) |',
    '| Árajánlat (PDF) | a fentiek, és ha megadja: az ügyfél neve, címe, elérhetősége és a megjegyzés, valamint a műhely neve, elérhetősége, címe és adószáma | a számítómotor | a motor PDF-fájlként elkészíti, és a szerveren tárolja (lásd a 7. pontot) |',
    '| Pro előfizetés (csak az Android-alkalmazásban) | a Google Play vásárlási azonosítója és a termék azonosítója | a számítómotoron át a Google Play fejlesztői felületéhez | a motor ellenőrzi az előfizetést; kártya- vagy fizetési adatot nem lát, azt a Google Play kezeli |',
    '',
    'A feltöltött fotót az alkalmazás a küldés előtt a készüléken kicsinyíti és újrakódolja, ilyenkor a fájl metaadatai (például a fotó készítésének helye) nem mennek tovább. Ha a böngésző a képet nem tudja beolvasni (például HEIC formátumnál), az alkalmazás az eredeti fájlt küldheti el, a benne tárolt metaadatokkal együtt. Ezt elkerülheti, ha JPEG vagy PNG képet tölt fel.',
    '',
    'A skicc-felismerés túlterhelés elleni korlátjához a szerverfüggvény a kérés IP-címét a memóriájában tartja; lemezre nem írja.',
    '',
    '## 3/A. Látogatottsági statisztika (Vercel Web Analytics)',
    '',
    'Az alkalmazás használatának összesített méréséhez a Vercel Web Analytics szolgáltatást használjuk. Azt szeretnénk látni, hányan használják az alkalmazást, milyen eszközről, és mely funkciókat érik el, hogy a fejlesztést erre alapozhassuk. Ez az Android-alkalmazásra is vonatkozik, mert az ugyanazt a webes alkalmazást jeleníti meg.',
    '',
    'A mérés a következőket rögzíti:',
    '',
    '- **Oldalmegnyitás:** az időpontot, az oldal webcímét a lekérdezés-paraméterek nélkül (például `/projects`), az oldal útvonalát, külső oldalról érkezésnél a hivatkozó oldal webcímét, valamint a mérőszkript és a mérést végző programcsomag (`@vercel/analytics`) verzióját.',
    '- **Az Ön eszközéről:** az operációs rendszert és a böngészőt (verzióval), az eszköz típusát (mobil, asztali vagy tablet), és a földrajzi helyet ország, régió és város szintjén. Ezeket a Vercel állapítja meg a kérésből.',
    '- **Három esemény:** amikor Ön elkészít egy rajzot, letölt egy árajánlat-PDF-et, vagy megnyomja a Pro előfizetés illetve a vásárlás-visszaállítás gombját. Az eseményhez csak rövid, kódolt jellemzők tartoznak: honnan indult (szekrény-tervező vagy konyhatervező), a bútortípus kódja (például `gardrob`), a konyha moduljainak száma, illetve a Pro gombnál az, hogy vásárlás vagy visszaállítás volt. Az eseményhez az oldalmegnyitás fenti adatai (az oldal webcíme lekérdezés nélkül, az útvonal, külső hivatkozónál a hivatkozó webcíme) is tartoznak.',
    '',
    '**Amit a mérés nem rögzít:** az Ön nevét, címét, elérhetőségét, az ügyfelei adatait, a megjegyzéseket, a műhely nevét, a méreteket, az árakat, a fájlneveket, a mentett projektek azonosítóit és a feltöltött képet. Ezeket az alkalmazás a mérésnek nem adja át.',
    '',
    '**Azonosítás és sütik:** a Vercel közlése szerint a látogatót a kérésből képzett azonosító (hash) különbözteti meg, amelyet 24 óra elteltével automatikusan eldob, és a mérés nem követi a látogatót más alkalmazások vagy weboldalak között. A mérés nem használ sütiket, és nem tárol adatot az Ön készülékén.',
    '',
    '**Jogalap:** az adatkezelő jogos érdeke (GDPR 6. cikk (1) bekezdés f) pontja): az alkalmazás használatának összesített megismerése és a fejlesztés irányának megválasztása.',
    '',
    '**Adatfeldolgozó:** a Vercel Inc., amely a webes alkalmazás tárhelye is (lásd a 6. pontot).',
    '',
    '## 4. Mi marad az Ön készülékén',
    '',
    'Az alábbiakat az alkalmazás a böngésző helyi tárhelyén tárolja (az Android-alkalmazásban a Chrome tárhelyén, az alkalmazás webcíméhez kötve). Hozzánk csak az jut el belőlük, amit egy funkció a 3. pont szerint elküld:',
    '',
    '- a mentett projektek (név, bútortípus, méretek, anyag, vasalat, ár, a konyha- és bútorrendszer-tervek),',
    '- az utoljára szerkesztett bútor és konyhaterv,',
    '- a Beállítások: a műhely neve, elérhetősége, címe, adószáma és a díjtételek,',
    '- a Pro előfizetésnél a Google Play vásárlási azonosítója.',
    '',
    'Az ügyfél nevét, címét és elérhetőségét az alkalmazás nem menti el a készülékre: csak az árajánlat elkészítéséhez küldi el a számítómotornak.',
    '',
    'A készüléken tárolt adatokat Ön törölheti a böngészőben (az Android-alkalmazásnál a Chrome-ban) az oldal adatainak törlésével. Előtte a Projektjeim oldalon a projektjeit és a beállításait fájlba mentheti.',
    '',
    '## 5. Mesterséges intelligencia',
    '',
    'A skicc-felismerést a **Google Gemini** nyelvi modellje végzi. A kiolvasott méret javaslat: a rajz és az árajánlat elkészítése előtt ellenőrizze.',
    '',
    '## 6. Akiknek az adat eljut',
    '',
    '| Szolgáltató | Feladat |',
    '|---|---|',
    '| Vercel | a webes alkalmazás és a skicc-felismerő szerverfüggvény üzemeltetése, valamint a látogatottsági statisztika (Vercel Web Analytics) szolgáltatása |',
    '| Google (Gemini API) | skicc-felismerés |',
    '| Render | a számítómotor üzemeltetése (árkalkuláció, DXF, PDF, Pro-ellenőrzés) |',
    '| Google (Google Play) | az Android-alkalmazás terjesztése, az előfizetés és a fizetés |',
    '',
    'Adatot nem adunk el, és marketingcélra senkinek nem adunk át.',
    '',
    '## 7. Meddig őrizzük',
    '',
    '- **A készüléken tárolt adatok:** amíg Ön nem törli őket.',
    '- **A rajz- és árajánlat-fájlok a számítómotoron:** a 24 óránál régebbi fájlokat a motor a következő rajz- vagy ajánlatkészítéskor törli.',
    '- **A Pro előfizetés ellenőrzésének eredménye:** legfeljebb 10 percig, a motor memóriájában.',
    '- **A feltöltött kép:** a szerverünk nem tárolja.',
    '- **Látogatottsági statisztika:** a Vercel az összesített mérési adatokat jelenlegi csomagunk szerint legalább 12 hónapig tárolja és jeleníti meg, és ennél tovább is tárolhatja; a látogató megkülönböztetésére szolgáló azonosítót 24 óra után eldobja.',
    '- **Technikai naplók:** a tárhely-szolgáltatók (Vercel, Render) a kérésekről saját technikai naplót vezetnek (például IP-cím, időpont, kért cím), a saját megőrzési idejük szerint.',
    '',
    '## 8. Az Ön jogai',
    '',
    'Kérheti adatai **megismerését**, **helyesbítését**, **törlését**, a kezelés **korlátozását**, és **tiltakozhat** a kezelés ellen. Kérését a fenti elérhetőségen jelezze; legfeljebb 1 hónapon belül válaszolunk. Mivel az alkalmazás fiókot nem kezel, és a szerveren keletkező fájlok rövid időn belül törlődnek, az adatok nagy része az Ön készülékén van, és ott Ön maga törölheti.',
    '',
    'Panasz esetén a **Nemzeti Adatvédelmi és Információszabadság Hatósághoz** fordulhat (1055 Budapest, Falk Miksa utca 9–11., ugyfelszolgalat@naih.hu, www.naih.hu), vagy bírósághoz.',
    '',
    '## 9. Biztonság',
    '',
    'Az alkalmazás és a szerverek között az adat titkosított kapcsolaton (HTTPS) utazik.',
    '',
    '## 10. Változások',
    '',
    'Ha a tájékoztató érdemben változik, ezen az oldalon jelezzük.',
    '',
    '**1.1-es változat (2026. december 2.):** a látogatottsági statisztika bevezetése miatt új a 3/A. pont, és módosult a 2., a 6. és a 7. pont.',
  ].join('\n'),
};
