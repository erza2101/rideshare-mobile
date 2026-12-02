# RideShare — Java 8

## Çfarë ndërtova

Shtova zgjedhjen lokale të vendtakimit për udhëtaren. Ajo mund ta shkruajë
vendtakimin dhe ta konfirmojë, ose ta kërkojë pozicionin vetëm pasi të shtypë
butonin. Pozicioni nuk kthehet në adresë dhe koordinatat nuk ruhen. Refuzimi,
skadimi i kohës dhe mungesa e mbështetjes nuk e bllokojnë zgjedhjen manuale.
Vendtakimi mbetet në gjendjen lokale të faqes dhe nuk i dërgohet shoferit.

## Provat që bëra

### Prova 1: Leja nuk kërkohet sapo hapet faqja.

**Hapat:** Hapa `/java-08-test` dhe kontrollova gjendjen fillestare. Pastaj
simulova suksesin e vendndodhjes me saktësi 37 m.

**Pritshmëria:** Faqja hapet pa nisur leximin e vendndodhjes; vetëm klikimi e
nis atë. Suksesi përfundon pritjen dhe shfaq saktësinë.

**Vëzhgimi:** Prova automatike në shfletues e gjeti gjendjen fillestare `idle`,
pa kërkesë vendndodhjeje dhe pa vendtakim të konfirmuar. Pas klikimit të
simuluar u shfaq “Pozicioni u mor” dhe “Saktësia: 37 m”. Ky ishte simulim, jo
lexim GPS nga pajisje fizike.

### Prova 2: Refuzimi i lejes nuk e bllokon përdoruesin.

**Hapat:** Simulova refuzimin e lejes dhe timeout-in, pastaj konfirmova një
vendtakim manual.

**Pritshmëria:** Gjendjet `denied` dhe `timeout` mbyllin pritjen, japin mesazh
në shqip dhe lënë fushën manuale të përdorshme.

**Vëzhgimi:** U shfaqën mesazhet përkatëse; pas dështimeve konfirmova
“Manual after failures”. Prova u krye me rezultate të simuluara, jo me
ndryshim real të lejes ose vonesë reale të GPS-it.

### Prova 3: Dëshmitë në GitHub nuk tregojnë adresën time reale.

**Hapat:** Kontrollova kodin dhe skedarët e rinj të kësaj jave para publikimit.

**Pritshmëria:** Të mos përfshihen koordinata ose adresa reale.

**Vëzhgimi:** Nuk shtova koordinata ose adresë personale. Kodi përdor vetëm
saktësinë e pozicionit dhe nuk i ruan koordinatat. Të dhënat e faqes së testit
janë fiktive. Skedarët nuk janë publikuar ende në GitHub.

### Provat shtesë të faqes së testimit

- Konfirmova “Biblioteka”; pasi ndryshova fushën në “Parkingu” pa konfirmuar,
  vendtakimi i konfirmuar mbeti “Biblioteka”.
- Teksti vetëm me hapësira shfaqi gabim dhe nuk e ndryshoi vendtakimin e
  konfirmuar.
- Mungesa e `navigator.geolocation` vendosi gjendjen `unavailable`; zgjedhja
  manuale vazhdoi të funksiononte.

Provat e ndërveprimit u bënë në shfletues me përgjigje të simuluara. Nuk u
krye provë në telefon fizik.

## Ku gjendet puna

- Komponenti i përbashkët: `aplikacioni/components/Vendtakimi.tsx`
- Përdorimi te detajet e udhëtimit: `aplikacioni/app/udhetimi/[id]/page.tsx`
- Faqja lokale e testimit: `aplikacioni/app/java-08-test/page.tsx`
- Konfigurimi i testit automatik: `mobile-week08.json`
- Skedari i varësive për testim: `aplikacioni/package-lock.json`
- Faqja e provës u përgjigj me HTTP 200 në zhvillim.

`npm run lint` dhe `npx tsc --noEmit` përfunduan pa gabime. Build-i prodhoi
faqen `/java-08-test` dhe përfundoi kompilimin e TypeScript-it, por Next.js
16.4.0 e ndali build-in me njoftimin se versioni preket nga një dobësi e
njohur sigurie dhe rekomandoi përditësim në 16.5.0. Prandaj build-i i
prodhimit nuk u konfirmua.

## Çfarë mbetet për përmirësim

Vendtakimi është vetëm zgjedhje lokale dhe nuk ruhet pas rifreskimit ose
dërgohet te shoferi. Duhet provuar edhe në telefon me lejen e pranuar dhe të
refuzuar. Përditësimi i Next.js për sigurinë duhet trajtuar veçmas.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të lexuar udhëzimin, zbatuar komponentin dhe përgatitur faqen e
testimit. Kontrollova vetë sjelljen në shfletues me prova të simuluara, lint-in
dhe TypeScript-in. Nuk pretendova se provova GPS-in real ose se kreva provën
me koleg.

## Prova me një hyrje të re

- Hyrja që provova: Vendtakimi i konfirmuar “Biblioteka”; ndryshova tekstin në
  “Parkingu” pa klikuar konfirmimin.
- Parashikimi im para klikimit: Vendtakimi i konfirmuar mbetet “Biblioteka”.
- Çfarë pashë realisht: Në provën automatike, vendtakimi i konfirmuar mbeti
  “Biblioteka”.
- Skedari dhe funksioni që e shpjegojnë:
  `aplikacioni/components/Vendtakimi.tsx`, gjendjet `teksti` dhe `vendtakimi`,
  si dhe funksioni `konfirmoVendtakimin`.
- Çfarë kuptova ose korrigjova: Teksti në fushë dhe zgjedhja e konfirmuar janë
  dy gjendje të ndara. Prova me koleg nuk është kryer ende; këtë rezultat duhet
  ta shpjegoj dhe ta verifikoj me kolegun.
