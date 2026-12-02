# RideShare — Java 9

## Çfarë ndërtova

Shtova ruajtjen e udhëtimeve të preferuara për përdoruesin e kyçur me GitHub.
Ylli dhe numri përditësohen menjëherë; pas suksesit konfirmohet ruajtja, kurse
gabimi i serverit e kthen pamjen dhe ofron provë tjetër. Preferimet lidhen me
llogarinë dhe ruhen në Neon, jo vetëm në gjendjen e shfletuesit. Kufizimi
unik në databazë ndalon kopjet për të njëjtin përdorues dhe udhëtim.

## Provat që bëra

### Prova 1: Ruajtja e suksesshme mbetet pas rifreskimit.

**Hapat:** Ekzekuto `schema-java09.sql` në Neon, hyr me GitHub, ruaj një
udhëtim dhe rifresko faqen.

**Pritshmëria:** Ylli bëhet i ruajtur pas përgjigjes së serverit dhe preferimi
lexohet përsëri nga databaza pas rifreskimit.

**Rezultati real:** U kyça me GitHub, ruajta udhëtimin e parë dhe pas
rifreskimit preferimi mbeti i ruajtur; numri i të preferuarave mbeti 1.
Skema `schema-java09.sql` ishte ekzekutuar më parë me sukses në Neon.

### Prova 2: Gabimi i serverit nuk lë një sukses të rremë në ekran.

**Hapat:** Nis nga një udhëtim i paruajtur dhe shkakto refuzim të kërkesës
para se serveri ta ruajë.

**Pritshmëria:** Numri dhe ylli kthehen në gjendjen e mëparshme, shfaqet gabimi
dhe butoni lejon provë tjetër.

**Rezultati real:** Në `/java-09-test` simulova përgjigje HTTP 503. Numri u
kthye nga 1 në 0, u shfaq “Nuk u ruajt. Provo përsëri.” dhe butoni u riaktivizua.
Klikimi i radhës me përgjigje suksesi e shfaqi “I ruajtur”.

### Prova 3: Klikimet e përsëritura nuk krijojnë kopje.

**Hapat:** Gjatë kërkesës kliko disa herë butonin; pas suksesit kontrollo
preferimin e përdoruesit për udhëtimin në databazë.

**Pritshmëria:** Butoni çaktivizohet gjatë pritjes dhe ka vetëm një rresht për
çiftin përdorues/udhëtim.

**Rezultati real:** Në faqen e simulimit dërgova dy klikime menjëherë;
interceptimi mori vetëm një kërkesë dhe numri përfundoi në 1. Kufizimi unik në
Neon është shtuar në SQL. Nuk u kontrollua drejtpërdrejt numri i rreshtave në
databazë.

## Ku gjendet puna

- Ndërfaqja optimiste dhe numri: `aplikacioni/lib/components/ListaUdhetimeve.tsx`
- Ruajtja në databazë: `aplikacioni/lib/preferimet.ts`
- API e mbrojtur me sesion: `aplikacioni/app/api/preferimet/route.ts`
- Tabela unike e preferimeve: `aplikacioni/schema-java09.sql`
- Faqja e listës së udhëtimeve: `aplikacioni/app/page.tsx`
- Faqja lokale me të dhëna fiktive (vetëm zhvillim): `/java-09-test`
- API e simulimit (vetëm zhvillim, nuk shkruan në Neon):
  `aplikacioni/app/api/java-09-test/preferimet/route.ts`

## Çfarë mbetet për përmirësim

Ruajtja reale pas rifreskimit u verifikua. Provat e gabimit të serverit dhe
klikimeve të përsëritura u kryen në simulim; provoji edhe me një koleg në
aplikacion nëse kërkohet nga udhëzimi. Unikaliteti i rreshtave nuk u kontrollua
drejtpërdrejt në databazë.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të lexuar udhëzimin dhe për të zbatuar ndryshimin. Testi i
ruajtjes reale u krye me llogarinë time GitHub dhe Neon. Gabimi dhe klikimet e
përsëritura u testuan me simulimin lokal.
