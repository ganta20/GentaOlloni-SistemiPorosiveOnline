# Skenarë shtesë të testimit të API-së (pikat 6–15)

Ekzekutoji në databazë zhvillimi me dy sesione klienti dhe një sesion administratori. Plotëso kolonën e rezultatit real pasi skenari të ekzekutohet.

| Skenari | Hapat | Rezultati i pritur | Rezultati real |
|---|---|---|---|
| Kufizimi i kyçjes | Dërgo 5 fjalëkalime të gabuara me të njëjtin email dhe IP brenda 15 minutave; provo sërish | 5 herë `401 INVALID_CREDENTIALS`, pastaj `429 LOGIN_RATE_LIMIT` | Pa ekzekutuar |
| CSRF | Dërgo `POST /cart` pa `X-CSRF-Token`, pastaj me tokenin e `GET /auth/me` | Pa token `403 CSRF_INVALID`; me token dhe sesion aktiv lejohet | Pa ekzekutuar |
| Skadimi i sesionit | Në test vendos `last_activity` më të vjetër se 30 minuta dhe thirr `GET /auth/me` | `401 UNAUTHENTICATED`; faqja e mbrojtur ridrejton te kyçja | Pa ekzekutuar |
| Porosi të njëkohshme për stokun e fundit | Dy klientë porosisin njëkohësisht produkt me stok 1 | Një porosi krijohet; tjetra merr `409 INSUFFICIENT_STOCK`; stoku s’bëhet negativ | Pa ekzekutuar |
| Anulim i përsëritur | Dërgo njëkohësisht dy `PATCH /orders/{id}` me `status=cancelled` | Stoku kthehet vetëm një herë; kërkesa e dytë merr konflikt/status final | Pa ekzekutuar |
| Kalimet e statusit | Admini provon `pending → confirmed → shipped → delivered`, pastaj kthimin mbrapa | Rruga përpara lejohet; kthimi mbrapa dhe ndryshimi pas statusit final marrin `409` | Pa ekzekutuar |
| Saktësia e zbritjes | Vendos `discount_percent=15`; krahaso katalogun, shportën dhe totalin e porosisë | Çmimi është i njëjtë kudo; p.sh. 100.00 bëhet 85.00 | Pa ekzekutuar |
| Stoku zero | Vendos `stock=0`, hap katalogun dhe provo `POST /cart` | Shfaqet 0, butoni çaktivizohet dhe API refuzon shtimin | Pa ekzekutuar |
| Adresa ekzistuese | Krijo porosinë e parë me adresë të re, pastaj zgjidhe adresën në porosinë tjetër | Përdoret `address_id` ekzistues; kodi postar ruhet veçmas | Pa ekzekutuar |
| Validimi i telefonit | Dërgo porosi me telefon të pavlefshëm dhe pastaj me numër të vlefshëm | I pavlefshmi merr `422 INVALID_PHONE`; i vlefshmi pranohet | Pa ekzekutuar |
| Favorite | Shto dhe hiq produkt te të preferuarat, rifresko katalogun dhe profilin | Gjendja ruhet në `favorites` dhe shfaqet pas rifreskimit | Pa ekzekutuar |
| Shportë bosh | Hape checkout-in pa produkte dhe provo dërgimin | Konfirmimi është i çaktivizuar; API kthen `422 CART_EMPTY` | Pa ekzekutuar |

## Skema e databazës

Në instalim të ri importo `backend/database.sql`. Në databazë ekzistuese ekzekuto vetëm një herë migrimin `docs/migrations/2026-12-pikat-6-15.sql` në databazën e duhur.
