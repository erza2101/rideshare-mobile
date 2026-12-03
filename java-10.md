# RideShare — Java 10

## Çfarë ndërtova

Shtova kërkesat e udhëtimit të ruajtura në Neon dhe sinkronizimin e gjendjes
çdo 5 sekonda. Udhëtari lexon vetëm kërkesën e vet; shoferi pronar lexon
kërkesat për udhëtimin e vet. Pranimi i përditëson kërkesën dhe vendet e lira
në një veprim atomik të databazës, kështu që pranimi i përsëritur nuk i ul
vendet përsëri. Gjatë ndërprerjes së rrjetit ndërfaqja mban të dhënat e fundit,
tregon paralajmërimin dhe i rifreskon pas rilidhjes.

## Përgatitja e provës

- ID-ja e udhëtimit fiktiv: 1
- Vendet fillestare: 2
- Roli i dritares së parë dhe i dytë: shofer dhe udhëtar
- Si i ndava dy sesionet pa ndarë fjalëkalime: [PLOTËSO]
- Ekzekutova `aplikacioni/schema-java10.sql` në Neon dhe verifikova tabelën:
  Po; `kerkesat_udhetimi` u krijua me sukses.
- Caktova shoferin pronar te udhëtimi i provës:
  Po; u lidh llogaria e shoferit me udhëtimin 1 dhe u caktuan 2 vende.

## Provat që bëra

### Prova 1: Kërkesa mbërrin te shoferi

- Hapat: [PLOTËSO]
- Çfarë prisja: [PLOTËSO]
- Çfarë panë realisht shoferi dhe udhëtari pa Refresh: [PLOTËSO]
- Ku e verifikova ruajtjen: [PLOTËSO]

### Prova 2: Pranimi përditëson të dy ekranet

- Hapat dhe vendet para/pas: [PLOTËSO]
- Përsëritja e pranimit dhe prova me 0 vende: [PLOTËSO]
- Çfarë panë realisht të dy përdoruesit: [PLOTËSO]

### Prova 3: Ndërprerja dhe rilidhja

- ID-ja e udhëtimit të ri, dritarja që kaloi offline dhe si e provova: [PLOTËSO]
- Pamja e fundit gjatë ndërprerjes: [PLOTËSO]
- Çfarë ndryshoi pas rilidhjes: [PLOTËSO]

## Ku gjendet puna

- Pamja që rilexon gjendjen dhe dërgon/pranon kërkesa:
  `aplikacioni/lib/components/GjendjaUdhetimit.tsx`
- API e gjendjes me kufizim sipas rolit:
  `aplikacioni/app/api/udhetimet/[id]/gjendja/route.ts`
- API e krijimit të kërkesës:
  `aplikacioni/app/api/udhetimet/[id]/kerkesa/route.ts`
- API e pranimit atomik:
  `aplikacioni/app/api/kerkesat/[id]/prano/route.ts`
- Leximi i gjendjes nga Neon: `aplikacioni/lib/kerkesat.ts`
- Skema e kërkesave: `aplikacioni/schema-java10.sql`
- Ekrani i udhëtimit: `aplikacioni/app/udhetimi/[id]/page.tsx`
- Ekrani i kërkesës: `aplikacioni/app/udhetimi/[id]/kerkesa/page.tsx`

## Prova me kolegun

- Hyrja e zgjedhur nga kolegu: [PLOTËSO]
- Parashikimi im para veprimit: [PLOTËSO]
- Vëzhgimi real dhe funksioni që e shpjegon: [PLOTËSO]

## Çfarë mbetet për përmirësim

Provat me dy llogari dhe sjellja offline duhen plotësuar me vëzhgime reale.
Sesioni i shfletuesit të provës ishte i dalë nga llogaria, ndaj ende nuk janë
verifikuar kërkesa, pranimi dhe sinkronizimi në dy sesione. Mos vendos ID reale
ose kredenciale në raport.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të lexuar udhëzimin dhe për të zbatuar ndryshimet. Do t’i
verifikoj vetë tri provat në aplikacion me dy sesione të ndara dhe të dhëna
fiktive; rezultatet reale do t’i plotësoj më sipër.
