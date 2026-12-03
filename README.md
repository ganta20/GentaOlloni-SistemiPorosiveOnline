# Sistemi për Menaxhimin e Porosive Online (porosi.)

**Projekti:** GentaOlloni-SistemiPorosiveOnline  
**Lënda:** Praktikë Profesionale (Semestri V)  
**Tema:** Sistemi për Menaxhimin e Porosive Online (E-Commerce)  

## 1. Përshkrimi i projektit
# Sistemi për Menaxhimin e Porosive Online (porosi.)

**Projekti:** GentaOlloni-SistemiPorosiveOnline  
**Lënda:** Praktikë Profesionale (Semestri V)  
**Tema:** Sistemi për Menaxhimin e Porosive Online (E-Commerce)  

## 1. Përshkrimi i projektit

Ky projekt është një aplikacion web për menaxhimin e porosive online (**porosi.**). Sistemi mundëson shfletimin dhe kërkimin e produkteve, menaxhimin e shportës në kohë reale, plotësimin e adresës së dërgesës, kryerjen e porosive dhe ndjekjen e historikut të porosive nga përdoruesi.

Sistemi është i orientuar në dy role kryesore:
- **Klienti:** mund të regjistrohet, të kyçet, të shfletojë produktet, të menaxhojë shportën, të realizojë porosi dhe të shohë historikun e porosive në profil.
- **Administratori:** mund të menaxhojë produktet dhe të përditësojë statuset e porosive.

## 2. Teknologjitë e përdorura

- **Frontend:** HTML5, CSS3, Bootstrap 5, Vanilla JavaScript (Fetch API).
- **Backend:** PHP (REST API me sesione dhe mbrojtje të roleve).
- **Databaza:** MySQL (komunikimi përmes PDO dhe transaksioneve SQL).
- **Mjedisi & Testimi:** XAMPP (Apache + MySQL), phpMyAdmin, Postman.
- **Versionimi:** Git dhe GitHub.

## 3. Struktura e projektit

```text
GentaOlloni-SistemiPorosiveOnline/
├── backend/
│   ├── api/
│   │   ├── auth.php
│   │   ├── cart.php
│   │   ├── index.php
│   │   ├── orders.php
│   │   ├── products.php
│   │   └── .htaccess
│   ├── config/
│   │   ├── db.php
│   │   └── db.example.php
│   ├── helpers/
│   │   ├── auth.php
│   │   └── response.php
│   └── database.sql
├── docs/
│   ├── Raporti_Teknik_1.docx
│   ├── Raporti_Teknik_2.docx
│   ├── Raporti_Teknik_3.docx
│   ├── Raporti_Teknik_4.docx
│   ├── arkitektura.png
│   ├── ERdiagrami.drawio.png
│   ├── databaza.md
│   └── testimi-api.md
├── frontend/
│   ├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── theme-override.css
│   ├── js/
│   │   ├── pages/
│   │   │   ├── auth.js
│   │   │   ├── cart.js
│   │   │   ├── checkout.js
│   │   │   ├── products.js
│   │   │   └── profile.js
│   │   └── services/
│   │       └── api.js
│   ├── index.html
│   ├── login.html
│   ├── cart.html
│   ├── checkout.html
│   └── profile.html
├── LICENSE
└── README.md
```

## 4. Databaza

Emri i databazës është `porosi_online` dhe përmban 8 tabela me lidhje `Foreign Key`:
- `users` – llogaritë e përdoruesve, fjalëkalimet e hash-uara dhe rolet (`customer`, `admin`).
- `addresses` – adresat e dërgesës të përdoruesve.
- `categories` – kategoritë e produkteve.
- `products` – produktet, përshkrimet, çmimet dhe stoku.
- `cart_items` – artikujt dhe sasitë në shportën e përdoruesit.
- `orders` – porositë e klientëve, adresa, statusi dhe totali.
- `order_items` – produktet brenda secilës porosi dhe çmimi për njësi.
- `payments` – mënyra dhe statusi i pagesës së porosisë.

## 5. Endpoint-et kryesore të API-së

**Adresa bazë:** `http://localhost/GentaOlloni-SistemiPorosiveOnline/backend/api`

| Metoda | Endpoint | Përshkrimi |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Regjistrimi i klientit të ri |
| `POST` | `/auth/login` | Kyçja e përdoruesit |
| `POST` | `/auth/logout` | Dalja nga sesioni |
| `GET` | `/auth/me` | Të dhënat e përdoruesit të kyçur |
| `GET` | `/products` | Lista e produkteve |
| `GET` | `/products/{id}` | Detajet e një produkti |
| `POST, PATCH, DELETE` | `/products` | Menaxhimi i produkteve (Admin) |
| `GET, POST, PUT, DELETE` | `/cart` | Menaxhimi i shportës së blerjeve |
| `GET` | `/orders` | Lista e porosive |
| `POST` | `/orders` | Krijimi i porosisë nga shporta (me transaksion SQL) |
| `PATCH` | `/orders/{id}` | Përditësimi i statusit të porosisë |

## 6. Instalimi dhe ekzekutimi

1. Instalo **XAMPP** dhe vendose projektin në `C:\xampp\htdocs\GentaOlloni-SistemiPorosiveOnline`.
2. Aktivizo **Apache** dhe **MySQL** nga XAMPP Control Panel.
3. Hape phpMyAdmin (`http://localhost/phpmyadmin`), krijo databazën `porosi_online` dhe importo `backend/database.sql`.
4. Kopjo `backend/config/db.example.php` në `backend/config/db.php` (ose kontrollo kredencialet lokale të databazës).
5. Hape aplikacionin në shfletues:  
   `http://localhost/GentaOlloni-SistemiPorosiveOnline/frontend/index.html`

## 7. Dokumentimi

Në folderin `docs/` gjenden:
- `Raporti_Teknik_1.docx`, `Raporti_Teknik_2.docx`, `Raporti_Teknik_3.docx` dhe `Raporti_Teknik_4.docx`
- `arkitektura.png` – diagrami i arkitekturës
- `ERdiagrami.drawio.png` – diagrami ER i databazës
- `databaza.md` dhe `testimi-api.md` – dokumentimi i skemës dhe testeve

## 8. Gjendja e projektit

- **Përfunduar (Versioni Beta – Raporti 1, 2, 3 dhe 4):** Databaza MySQL, REST API në PHP, ndërfaqja e plotë e klientit (`index.html`, `login.html`, `cart.html`, `checkout.html`, `profile.html`), testimet funksionale e kufitare dhe konfigurimi i sigurisë (`db.example.php`).
- **Mbetet për versionin Final:** Paneli grafik i administratorit për menaxhimin e produkteve dhe statuseve të porosive, shfaqja e artikujve të detajuar brenda secilës porosi dhe publikimi online (deployment).
Ky projekt është një aplikacion web për menaxhimin e porosive online (**porosi.**). Sistemi mundëson shfletimin dhe kërkimin e produkteve, menaxhimin e shportës në kohë reale, plotësimin e adresës së dërgesës, kryerjen e porosive dhe ndjekjen e historikut të porosive nga përdoruesi.

Sistemi është i orientuar në dy role kryesore:
- **Klienti:** mund të regjistrohet, të kyçet, të shfletojë produktet, të menaxhojë shportën, të realizojë porosi dhe të shohë historikun e porosive në profil.
- **Administratori:** mund të menaxhojë produktet dhe të përditësojë statuset e porosive.

## 2. Teknologjitë e përdorura

- **Frontend:** HTML5, CSS3, Bootstrap 5, Vanilla JavaScript (Fetch API).
- **Backend:** PHP (REST API me sesione dhe mbrojtje të roleve).
- **Databaza:** MySQL (komunikimi përmes PDO dhe transaksioneve SQL).
- **Mjedisi & Testimi:** XAMPP (Apache + MySQL), phpMyAdmin, Postman.
- **Versionimi:** Git dhe GitHub.

## 3. Struktura e projektit

```text
GentaOlloni-SistemiPorosiveOnline/
├── backend/
│   ├── api/
│   │   ├── auth.php
│   │   ├── cart.php
│   │   ├── index.php
│   │   ├── orders.php
│   │   ├── products.php
│   │   └── .htaccess
│   ├── config/
│   │   └── db.php
│   ├── helpers/
│   │   ├── auth.php
│   │   └── response.php
│   └── database.sql
├── docs/
│   ├── Raporti_Teknik_1.docx
│   ├── Raporti_Teknik_2.docx
│   ├── Raporti_Teknik_3.docx
│   ├── arkitektura.png
│   ├── ERdiagrami.drawio.png
│   ├── databaza.md
│   └── testim-api.md
├── frontend/
│   ├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── theme-override.css
│   ├── js/
│   │   ├── pages/
│   │   │   ├── auth.js
│   │   │   ├── cart.js
│   │   │   ├── checkout.js
│   │   │   ├── products.js
│   │   │   └── profile.js
│   │   └── services/
│   │       └── api.js
│   ├── index.html
│   ├── login.html
│   ├── cart.html
│   ├── checkout.html
│   └── profile.html
├── LICENSE
└── README.md
```

## 4. Databaza

Emri i databazës është `porosi_online` dhe përmban 8 tabela me lidhje `Foreign Key`:
- `users` – llogaritë e përdoruesve, fjalëkalimet e hash-uara dhe rolet (`customer`, `admin`).
- `addresses` – adresat e dërgesës të përdoruesve.
- `categories` – kategoritë e produkteve.
- `products` – produktet, përshkrimet, çmimet dhe stoku.
- `cart_items` – artikujt dhe sasitë në shportën e përdoruesit.
- `orders` – porositë e klientëve, adresa, statusi dhe totali.
- `order_items` – produktet brenda secilës porosi dhe çmimi për njësi.
- `payments` – mënyra dhe statusi i pagesës së porosisë.

## 5. Endpoint-et kryesore të API-së

**Adresa bazë:** `http://localhost/GentaOlloni-SistemiPorosiveOnline/backend/api`

| Metoda | Endpoint | Përshkrimi |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Regjistrimi i klientit të ri |
| `POST` | `/auth/login` | Kyçja e përdoruesit |
| `POST` | `/auth/logout` | Dalja nga sesioni |
| `GET` | `/auth/me` | Të dhënat e përdoruesit të kyçur |
| `GET` | `/products` | Lista e produkteve |
| `GET` | `/products/{id}` | Detajet e një produkti |
| `POST, PATCH, DELETE` | `/products` | Menaxhimi i produkteve (Admin) |
| `GET, POST, PUT, DELETE` | `/cart` | Menaxhimi i shportës së blerjeve |
| `GET` | `/orders` | Lista e porosive |
| `POST` | `/orders` | Krijimi i porosisë nga shporta (me transaksion SQL) |
| `PATCH` | `/orders/{id}` | Përditësimi i statusit të porosisë |

## 6. Instalimi dhe ekzekutimi

1. Instalo **XAMPP** dhe vendose projektin në `C:\xampp\htdocs\GentaOlloni-SistemiPorosiveOnline`.
2. Aktivizo **Apache** dhe **MySQL** nga XAMPP Control Panel.
3. Hape phpMyAdmin (`http://localhost/phpmyadmin`), krijo databazën `porosi_online` dhe importo `backend/database.sql`.
4. Kontrollo konfigurimin në `backend/config/db.php`.
5. Hape aplikacionin në shfletues:  
   `http://localhost/GentaOlloni-SistemiPorosiveOnline/frontend/index.html`

## 7. Dokumentimi

Në folderin `docs/` gjenden:
- `Raporti_Teknik_1.docx`, `Raporti_Teknik_2.docx` dhe `Raporti_Teknik_3.docx`
- `arkitektura.png` – diagrami i arkitekturës
- `ERdiagrami.drawio.png` – diagrami ER i databazës
- `databaza.md` dhe `testimi-api.md` – dokumentimi i skemës dhe testeve

## 8. Gjendja e projektit

- **Përfunduar (Raporti 1, 2 dhe 3):** Databaza MySQL, REST API në PHP dhe ndërfaqja e plotë e klientit (`index.html`, `login.html`, `cart.html`, `checkout.html`, `profile.html`) me integrim të plotë frontend–backend–databazë.
- **Mbetet për versionin Beta:** Paneli grafik i administratorit për menaxhimin e produkteve dhe statuseve të porosive, shfaqja e artikujve të detajuar brenda secilës porosi dhe publikimi final (deployment).
