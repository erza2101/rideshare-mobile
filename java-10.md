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
- Si i ndava dy sesionet pa ndarë fjalëkalime: Nuk u krijuan dy sesione të
  kyçura; hyrja e udhëtarit nuk u krye, prandaj prova me dy llogari nuk u bë.
- Ekzekutova `aplikacioni/schema-java10.sql` në Neon dhe verifikova tabelën:
  Po; `kerkesat_udhetimi` u krijua me sukses.
- Caktova shoferin pronar te udhëtimi i provës:
  Po; u lidh llogaria e shoferit me udhëtimin 1 dhe u caktuan 2 vende.

## Provat që bëra

### Prova 1: Kërkesa mbërrin te shoferi

- Hapat: Nuk u dërgua kërkesë, sepse sesioni i udhëtarit nuk u kyç.
- Çfarë prisja: Pas kërkesës nga udhëtari, kërkesa të ruhet në Neon dhe të
  shfaqet te shoferi pas sinkronizimit automatik, pa rifreskim manual.
- Çfarë panë realisht shoferi dhe udhëtari pa Refresh: Nuk u verifikua me dy
  përdorues. Faqja e shoferit shfaqi 2 vende të lira dhe shoferin e caktuar;
  lista e kërkesave ishte bosh.
- Ku e verifikova ruajtjen: Tabela `kerkesat_udhetimi` u krijua, por nuk u
  verifikua ruajtja e një kërkese konkrete.

### Prova 2: Pranimi përditëson të dy ekranet

- Hapat dhe vendet para/pas: Nuk u provua pranimi. Udhëtimi kishte 2 vende
  para provës; vlera pas pranimit nuk u mat.
- Përsëritja e pranimit dhe prova me 0 vende: Nuk u provuan.
- Çfarë panë realisht të dy përdoruesit: Nuk u testua me dy përdorues të kyçur.

### Prova 3: Ndërprerja dhe rilidhja

- ID-ja e udhëtimit të ri, dritarja që kaloi offline dhe si e provova: Nuk u
  krye provë offline; nuk u krijua udhëtim i ri.
- Pamja e fundit gjatë ndërprerjes: Nuk u vëzhgua.
- Çfarë ndryshoi pas rilidhjes: Nuk u vëzhgua.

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

- Hyrja e zgjedhur nga kolegu: Nuk u bë provë me koleg.
- Parashikimi im para veprimit: Nuk u caktua, sepse prova nuk u zhvillua.
- Vëzhgimi real dhe funksioni që e shpjegon: Nuk ka vëzhgim real për të
  raportuar; nevojitet provë me një koleg dhe dy sesione të ndara.

## Çfarë mbetet për përmirësim

Provat me dy llogari, pranimi, sjellja offline/rilidhje dhe prova me kolegun
nuk u kryen. Sesioni i shfletuesit të provës ishte i dalë nga llogaria dhe nuk u
kyç llogaria e dytë. Rezultatet e këtyre provave duhen plotësuar pas kryerjes
së tyre. Mos vendos ID reale ose kredenciale në raport.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora AI për të lexuar udhëzimin dhe për të zbatuar ndryshimet. Do t’i
verifikoj tri provat në aplikacion me dy sesione të ndara dhe të dhëna fiktive;
rezultatet reale do t’i shtoj pas testimit.
