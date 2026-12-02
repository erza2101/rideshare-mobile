# RideShare — Java 8

## Çfarë ndërtova

Shtova zgjedhjen lokale të vendtakimit për udhëtaren. Ajo mund ta shkruajë
vendtakimin dhe ta konfirmojë, ose ta kërkojë pozicionin vetëm pasi të shtypë
butonin. Pozicioni nuk kthehet në adresë dhe koordinatat nuk ruhen. Refuzimi,
skadimi i kohës dhe mungesa e mbështetjes nuk e bllokojnë zgjedhjen manuale.
Vendtakimi mbetet në gjendjen lokale të faqes dhe nuk i dërgohet shoferit.

## Provat që bëra

### Prova 1: Leja nuk kërkohet sapo hapet faqja.

**Hapat:** Hapa `http://localhost:3000/java-08-test` në shfletues, rifreskova
faqen dhe kontrollova gjendjen para klikimit. Pastaj klikova butonin e
vendndodhjes; mjeti i testimit ktheu një rezultat suksesi të simuluar me
saktësi 37 m.

**Pritshmëria:** Faqja hapet pa kërkuar leje. Vetëm klikimi e nis leximin;
suksesi e mbyll pritjen dhe shfaq saktësinë.

**Vëzhgimi real në provën e shfletuesit:** Faqja nisi me gjendjen `idle`, pa
dialog lejeje dhe pa vendtakim të konfirmuar. Pas klikimit me përgjigjen e
simuluar u shfaq “Pozicioni u mor” dhe “Saktësia: 37 m”. Kjo provon sjelljen
pas suksesit të simuluar, jo pranimin e lejes ose GPS-in në telefon fizik.

### Prova 2: Refuzimi i lejes nuk e bllokon përdoruesin.

**Hapat:** Në faqen e testimit, prova automatike ktheu fillimisht rezultatin e
refuzimit (`PERMISSION_DENIED`) dhe pastaj të timeout-it (`TIMEOUT`). Pas
këtyre rezultateve shkrova dhe konfirmova vendtakim manual.

**Pritshmëria:** Refuzimi shfaq mesazh në shqip dhe lejon vendtakim manual;
timeout-i mbyll pritjen, shfaq mesazh dhe lejon provë tjetër ose zgjedhje
manuale.

**Vëzhgimi real në provën e shfletuesit:** Refuzimi vendosi gjendjen `denied`,
timeout-i vendosi `timeout`, dhe pas tyre konfirmova me sukses “Manual after
failures”. Këto gabime u simuluan; nuk e ndryshova lejen e pajisjes dhe nuk
provokova vonesë reale të GPS-it.

### Prova 3: Dëshmitë në GitHub nuk tregojnë adresën time reale.

**Hapat:** Kontrollova listën e skedarëve të Java 8 të përfshirë në commit dhe
rregullin `.env*` në `.gitignore`; kontrollova gjithashtu që kodi i komponentit
nuk ruan koordinatat.

**Pritshmëria:** Raporti dhe kodi i publikuar të mos përmbajnë koordinata,
adresa reale ose sekrete.

**Vëzhgimi real:** Commit-i i Java 8 përfshin vetëm faqen e testimit me të dhëna
fiktive, komponentin, lidhjen e tij te detajet dhe këtë raport e konfigurimin.
Nuk përfshin `.env` ose koordinata. Komponenti përdor vetëm saktësinë në metra;
koordinatat nuk shfaqen, dërgohen ose ruhen.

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
