# MKE készülékösszesítő

Nyilvános, böngészőben futó webalkalmazás több Excel-rendelés termékeinek összesítésére.

## Mit csinál?

- egyszerre több `.xlsx` fájlt olvas be;
- minden munkalapon automatikusan felismeri a `Product Name` és `Required Count` oszlopokat;
- az iPhone készülékeket modellenként, Apple előtag nélkül összesíti;
- az iPadeket generáció szerint, az Apple Watchokat modell és méret szerint bontja;
- a Samsung készülékeket Galaxy S, J, A és XCover csoportra bontja;
- a Huawei készülékeket egy, a Xiaomi/Redmi/POCO készülékeket egy másik csoportba rendezi;
- a tableteket, viselhető eszközöket, konzolokat, audiótermékeket és tartozékokat is összesíti;
- az eredmény formázott Excelként vagy CSV-ként letölthető;
- a feltöltött fájlokat nem küldi szerverre, a feldolgozás helyben, a böngészőben történik.

## Helyi futtatás

```bash
npm install
npm run dev
```

## Ellenőrzés

```bash
npm test
npm run build
```

Az oldal a `main` branch minden frissítésekor automatikusan GitHub Pagesre települ.
