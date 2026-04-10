import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Inizio seed...");

  // -------------------- HERO --------------------
  await prisma.hero.upsert({
    where: { id: 1 },
    update: {},
    create: {
      titolo: "Chiesa Parrocchiale dei Santi Giacomo e Filippo",
      sottotitolo: "Taggia, Liguria",
      immagine: "/img/internoTaggia.jpg",
      testo_bottone: "Esplora la storia e le opere",
    },
  });

  // -------------------- INFO CHIESA --------------------
  await prisma.infoChiesa.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nome: "Chiesa Parrocchiale dei Santi Giacomo e Filippo",
      indirizzo: "Via Cardinal Gastaldi, 18018 Taggia IM",
      telefono: "0184 475176",
      anno_inaugurazione: "1675",
      stile: "Romanico",
      provincia: "Imperia",
    },
  });

  // -------------------- ORARI DI APERTURA --------------------
  const orariApertura = [
    { giorno: "Lunedì",    ore: "06:30 – 18:30" },
    { giorno: "Martedì",   ore: "06:30 – 18:30" },
    { giorno: "Mercoledì", ore: "06:30 – 18:30" },
    { giorno: "Giovedì",   ore: "06:30 – 18:30" },
    { giorno: "Venerdì",   ore: "06:30 – 18:30" },
    { giorno: "Sabato",    ore: "06:30 – 18:30" },
    { giorno: "Domenica",  ore: "08:30 – 18:30" },
  ];
  await prisma.orarioApertura.deleteMany();
  await prisma.orarioApertura.createMany({ data: orariApertura });

  // -------------------- CARD ORARI --------------------
  // Orario Sante Messe
  const cardMesse = await prisma.cardOrario.upsert({
    where: { id: 1 },
    update: {},
    create: { titolo: "Orario Sante Messe", ordine: 1 },
  });
  await prisma.rigaOrario.deleteMany({ where: { card_id: cardMesse.id } });
  await prisma.rigaOrario.createMany({
    data: [
      { nome: "Giorni feriali",   fascia_oraria: "08:30 · 18:30 (sospesa in luglio e agosto)", ordine: 1, card_id: cardMesse.id },
      { nome: "Giorni prefestivi", fascia_oraria: "17:00 · 18:30", ordine: 2, card_id: cardMesse.id },
      { nome: "Giorni festivi",   fascia_oraria: "08:30 · 10:30 · 18:30", ordine: 3, card_id: cardMesse.id },
    ],
  });

  // Altre Celebrazioni
  const cardCelebrazioni = await prisma.cardOrario.upsert({
    where: { id: 2 },
    update: {},
    create: { titolo: "Altre Celebrazioni", ordine: 2 },
  });
  await prisma.rigaOrario.deleteMany({ where: { card_id: cardCelebrazioni.id } });
  await prisma.rigaOrario.createMany({
    data: [
      { nome: "Preghiera delle Lodi",  fascia_oraria: "Lun – Sab · 08:15", ordine: 1, card_id: cardCelebrazioni.id },
      { nome: "Adorazione Eucaristica", fascia_oraria: "Giovedì · 17:30",  ordine: 2, card_id: cardCelebrazioni.id },
    ],
  });

  // Confessioni
  const cardConfessioni = await prisma.cardOrario.upsert({
    where: { id: 3 },
    update: {},
    create: { titolo: "Confessioni", ordine: 3 },
  });
  await prisma.rigaOrario.deleteMany({ where: { card_id: cardConfessioni.id } });
  await prisma.rigaOrario.createMany({
    data: [
      { nome: "Don Jean Marie – Giovedì", fascia_oraria: "20:30 – 21:30", ordine: 1, card_id: cardConfessioni.id },
      { nome: "Don Jean Marie – Sabato",  fascia_oraria: "10:00 – 11:00", ordine: 2, card_id: cardConfessioni.id },
      { nome: "Don Andrea – Giovedì",     fascia_oraria: "17:30 – 18:30", ordine: 3, card_id: cardConfessioni.id },
    ],
  });

  // -------------------- PAGINA CHIESA --------------------
  const descrizioneChiesa = `La Chiesa parrocchiale dei Santi Giacomo e Filippo si presenta, oggi, come il risultato del profondo aggiornamento operato su di una più antica fabbrica medievale, avvenuto sullo scorcio del XVII secolo.

Già costruito ai margini dell'abitato tardo-medievale sullo stesso sito ove sorge tuttora, il vecchio edificio aveva la medesima intitolazione ai Santi Apostoli, intitolazione arcaica, frutto forse di una scelta effettuata al tempo della prima cristianizzazione del Ponente Ligure. La costruzione, di ragguardevoli dimensioni e munita di una semplificata facciata, era scandita in tre navate. La volumetria imponente giustificherebbe altresì la presenza di un collegio di canonici, attestato a Taggia dai documenti d'archivio, collegio all'origine anche della fondazione dell'Ospedale di carità nel 1212. Alcuni elementi di questa fase costruttiva più antica sono tuttora conservati in chiesa, mentre pochissimi altri furono poi ricollocati nel tessuto urbano, seppure in maniera decontestualizzata.

L'edificio, nella sua fase quattrocentesca, per le sue caratteristiche di sobrietà e rigorosa lavorazione della pietra, poteva essere riferito a maestranze lombarde, già ben attestate nel Ponente della Liguria in quegli anni. La copertura del tetto in legno e lamina di pietra, la tipica separazione degli ingressi e degli spazi dedicati a uomini e donne, nonché la presenza di numerose cappelle dall'intitolazione quasi identica a quella attuale, ne risultano le caratteristiche salienti evidenziate dai documenti d'archivio.

A seguito delle nuove disposizioni cultuali scaturite dal Concilio di Trento (1542-1563) applicate ovunque con rigore, anche nella chiesa parrocchiale di Taggia si attuarono diversi lavori di sistemazione, così divenuti necessari.

La radicale ricostruzione in forme barocche si allineò ai fermenti di rinnovamento che attraversarono tutta la Liguria nel Seicento, espressa e giustificata da un contemporaneo fiorire di nuovi cantieri un po' in tutti i paesi.

Principale sostenitore e finanziatore della nuova fabbrica, inaugurata il 23 maggio 1675, fu il Cardinale Gastaldi, membro della curia Pontificia come Cardinale di Santa Prudenziana e Santa Anastasia. Secondo quanto ipotizzato dal professor Fulvio Cervini, il nobile e religioso mecenate tabiese avrebbe individuato nell'architetto romano Giuseppe Arcucci la figura professionale adatta alla progettazione della nuova parrocchiale, che sarà comunque messa in opera dal capomastro Girolamo Arlotti di Riva (quest'ultimo attivo a Taggia anche per il cantiere della chiesa della Santissima Trinità nel 1690).

Dal nuovo cantiere emerse un edificio dalla volumetria paragonabile all'antico, forse maggiorato in larghezza verso il lato sinistro della piazza.

La facciata, di gusto rigoroso, che tuttora si staglia imponente a chiudere ad est l'intima piazza antistante la parrocchiale, è composta di due ordini di lesene e provvista in alto di un timpano regolare; ospita, inoltre, la lapide in ricordo del munifico Cardinale Gastaldi. Tre portali in marmo bianco venato danno accesso alla chiesa.

L'interno si rivela un'ampia aula unica rettangolare con accentuato presbiterio; lungo ciascun lato si aprono sette cappelle con frontespizio arcuato o architravato (secondo un ritmo serliano), separate da lesene binate e introdotte da balaustra.

Nelle lunette della volta a botte ampie finestre garantiscono l'approvvigionamento di luce.

I documenti d'archivio riferiscono che nei secoli il patrimonio di terre, rendite, paramenti e oggetti relativi al culto, i donativi amministrati dal collegio dei canonici, si fecero davvero ingenti. Le famiglie tabiesi più facoltose facevano a gara per testimoniare la propria fede anche attraverso lasciti importanti.

Col tempo, la chiesa già di notevoli dimensioni, risulterà addirittura incapace di contenere la popolazione dei fedeli. Esattamente sotto l'edificio si ricavò lo spazio dedicato al cimitero (sepolture per i sacerdoti e i chierici, il popolo minuto, famiglie nobili etc).`

  await prisma.paginaChiesa.upsert({
    where: { id: 1 },
    update: { descrizione: descrizioneChiesa },
    create: {
      titolo: "Le Chiesa e le opere",
      sottotitolo: "Chiesa Parrocchiale dei Santi Giacomo e Filippo · Taggia",
      descrizione: descrizioneChiesa,
    },
  });

  // -------------------- PAGINA ATTIVITA --------------------
  await prisma.paginaAttivita.upsert({
    where: { id: 1 },
    update: {},
    create: {
      titolo: "Attività Parrocchiali",
      sottotitolo: "La vita della nostra comunità",
    },
  });

  // -------------------- OPERE --------------------
  const opera1 = await prisma.opera.upsert({
    where: { qr_slug: "cappella-san-benedetto-revelli" },
    update: {},
    create: {
      titolo: "CAPPELLA DI SAN BENEDETTO REVELLI",
      sottotitolo: undefined,
      immagine: "/img/fotoProva.jpg",
      descrizione: `Fondata agli albori del XV secolo da committenza privata, divenne presto il luogo della devozione comunitaria di Taggia, in quanto riferita al Santo protettore Benedetto Revelli. Vescovo di Albenga e autore, secondo le intenzioni popolari, di numerosi interventi salvifici nei confronti della città, Benedetto guadagnò un vastissimo seguito popolare. Ne sono testimonianza gli imponenti festeggiamenti in corso ogni anno a febbraio: nella notte dei fuochi e dei furgari si ricordano i tempi barbari degli assalti pirateschi; nel giorno del corteo storico si riporta in scena l'istituzione della tradizionale processione religiosa ex-voto. Nel 1625 infatti, durante la guerra dei trent'anni, a seguito della salvezza garantita da San Benedetto in occasione di un attacco di truppe franco-sabaude, si decise la processione di ringraziamento tuttora in vigore.

Il ruolo comunitario "di altare civico" della cappella di San Benedetto è annunciato dalla balaustra, abbellita da angeli, che si protende nella navata. L'altare, messo in opera da Giovanni Filippo Marvaldi nel 1733, si rivela all'esame una manifattura preziosa e aggiornata, con un largo uso di marmo, alabastro e stucchi.

La pala, opera di un ignoto pittore ligure della fine del seicento, raffigura i Santi Benedetto Revelli, Domenico e Francesco Saverio. La presenza di San Domenico accanto a quella del titolare della cappella è giustificata dalla secolare presenza dell'ordine dei padri predicatori a Taggia. Francesco Saverio fu oggetto di particolare devozione da parte della munifica famiglia Lercari.

La cappella ospita anche il dipinto dedicato ai santi protettori dei muratori e scalpellini Santi Quattro Coronati, la cui devozione venne associata all'altare nel XVIII secolo.`,
      qr_slug: "cappella-san-benedetto-revelli",
      mappa_x: null,
      mappa_y: null,
      info: {
        create: [
          { nome: "Autore",     valore: "Giovanni Filippo Marvaldi", ordine: 1 },
          { nome: "Periodo",    valore: "XV secolo",                 ordine: 2 },
          { nome: "Anno",       valore: "1625 / 1733",               ordine: 3 },
          { nome: "Dimensioni", valore: "246 × 243 cm",              ordine: 4 },
          { nome: "Ubicazione", valore: "Santuario della Madonna Miracolosa, Taggia", ordine: 5 },
        ],
      },
      domande: {
        create: [
          {
            testo: "Chi ha commissionato la cappella?",
            risposta: "La cappella fu fondata agli albori del XV secolo da committenza privata, diventando presto luogo di devozione comunitaria di Taggia in quanto riferita al Santo protettore Benedetto Revelli.",
          },
          {
            testo: "Cosa raffigura la pala d'altare?",
            risposta: "La pala, opera di un ignoto pittore ligure della fine del Seicento, raffigura i Santi Benedetto Revelli, Domenico e Francesco Saverio.",
          },
          {
            testo: "Perché San Francesco Saverio è presente?",
            risposta: "Francesco Saverio fu oggetto di particolare devozione da parte della munifica famiglia Lercari, che finanziò largamente la cappella e diversi altri luoghi sacri della città.",
          },
        ],
      },
    },
  });

  const opera2 = await prisma.opera.upsert({
    where: { qr_slug: "cappella-santi-andrea-giuseppe-eligio" },
    update: {},
    create: {
      titolo: "CAPPELLA DEI SANTI ANDREA, GIUSEPPE E ELIGIO",
      sottotitolo: undefined,
      immagine: "/img/fotoProva1.jpg",
      descrizione: `Fondata nel 1578 ed inizialmente dedicata al solo Sant'Andrea, vide aggiungersi la devozione a San Giuseppe da parte della compagnia dei moribondi, seguita nel 1579 da quella a Sant'Eligio patrono dei mulattieri e maniscalchi; quest'ultimo, venerato a livello locale col nome di Sant'Alò, era celebrato con una benedizione, da parte del parroco, agli animali da soma cui seguiva una corsa detta "dei Barberi" lungo le vie cittadine.

Al centro dell'altare, si trova l'ancona di Maurizio Carrega Madonna con Gesù Bambino e Santi Andrea, Giuseppe e Eligio del 1785: questa si colloca perfettamente nella produzione del pittore portorino, buon interprete del gusto barocco classico romano, amato dalla committenza tabiese sullo scorcio del XVIII secolo. Dalla sua bottega furono poi eseguiti, verosimilmente negli stessi anni, i due dipinti laterali a corredo della cappella: il Matrimonio della Vergine e L'incontro di Maria e Giuseppe.`,
      qr_slug: "cappella-santi-andrea-giuseppe-eligio",
      mappa_x: null,
      mappa_y: null,
      info: {
        create: [
          { nome: "Autore",     valore: "Maurizio Carrega",          ordine: 1 },
          { nome: "Periodo",    valore: "XVI–XVIII secolo",           ordine: 2 },
          { nome: "Anno",       valore: "1578 / 1785",               ordine: 3 },
          { nome: "Dimensioni", valore: "n.d.",                      ordine: 4 },
          { nome: "Ubicazione", valore: "Santuario della Madonna Miracolosa, Taggia", ordine: 5 },
        ],
      },
      domande: {
        create: [
          {
            testo: "A chi è dedicata la cappella?",
            risposta: "La cappella è dedicata ai Santi Andrea, Giuseppe e Eligio. Fondata nel 1578 dedicata al solo Sant'Andrea, vi si aggiunse la devozione a San Giuseppe e poi, nel 1579, a Sant'Eligio, patrono dei mulattieri e maniscalchi, venerato localmente come Sant'Alò.",
          },
          {
            testo: "Chi ha dipinto l'ancona centrale?",
            risposta: "L'ancona centrale è opera di Maurizio Carrega del 1785, pittore portorino buon interprete del gusto barocco classico romano, molto amato dalla committenza tabiese nel XVIII secolo.",
          },
          {
            testo: "Cosa raffigura il dipinto principale?",
            risposta: "Il dipinto principale raffigura la Madonna con Gesù Bambino e i Santi Andrea, Giuseppe e Eligio.",
          },
        ],
      },
    },
  });

  console.log(`Opere create: ${opera1.titolo}, ${opera2.titolo}`);

  // -------------------- ATTIVITA --------------------
  await prisma.attivita.deleteMany();
  await prisma.attivita.createMany({
    data: [
      {
        titolo: "Grest",
        quando: "Giugno – Agosto · Lunedì / Venerdì  09:00 – 16:00",
        target: "Bambini e ragazzi dai 6 ai 14 anni",
        descrizione: "Il Grest (GRuppo ESTivo) è il centro estivo parrocchiale che ogni anno anima i mesi di giugno, luglio e agosto. Animatori volontari — in gran parte giovani della parrocchia — organizzano giornate di giochi, laboratori creativi, gite e attività sportive all'aperto. Il Grest è un punto di riferimento per le famiglie del territorio e un'occasione preziosa per i ragazzi di crescere insieme in un ambiente sereno e accogliente.",
        ordine: 1,
      },
      {
        titolo: "Catechismo",
        quando: "Ottobre – Maggio · Mercoledì e Sabato",
        target: "Bambini e ragazzi in preparazione ai sacramenti",
        descrizione: "Il percorso di catechesi accompagna i ragazzi dalla Prima Comunione alla Cresima attraverso incontri settimanali guidati dai catechisti parrocchiali. I gruppi sono suddivisi per età e anno sacramentale. Gli incontri alternano momenti di riflessione, preghiera, gioco e confronto, con l'obiettivo di aiutare i ragazzi a conoscere la propria fede e a viverla nella quotidianità.",
        ordine: 2,
      },
      {
        titolo: "Coro Parrocchiale",
        quando: "Tutto l'anno · Prove il venerdì ore 20:30",
        target: "Aperto a tutti, nessun requisito musicale richiesto",
        descrizione: "Il coro parrocchiale anima le celebrazioni liturgiche della domenica e delle feste solenni. Il gruppo è aperto a chiunque voglia mettere la propria voce al servizio della comunità, senza necessità di competenze musicali formali. Le prove settimanali sono anche un momento di incontro e amicizia tra i coristi. Il repertorio spazia dal canto gregoriano ai canti liturgici contemporanei.",
        ordine: 3,
      },
      {
        titolo: "Caritas Parrocchiale",
        quando: "Tutto l'anno · Martedì e Giovedì 10:00 – 12:00",
        target: "Volontari disponibili ad aiutare il prossimo",
        descrizione: "La Caritas parrocchiale coordina i servizi di solidarietà a favore delle famiglie in difficoltà del territorio tabiese. Le attività includono la distribuzione di beni alimentari e di prima necessità, il supporto alle persone anziane e sole, e l'accompagnamento nelle pratiche burocratiche. Chiunque voglia offrire il proprio tempo come volontario è il benvenuto: non è richiesta alcuna esperienza pregressa.",
        ordine: 4,
      },
      {
        titolo: "Gruppo Giovani",
        quando: "Tutto l'anno · Venerdì ore 21:00",
        target: "Giovani dai 18 ai 30 anni",
        descrizione: "Il Gruppo Giovani è uno spazio di incontro, confronto e crescita per i ragazzi e le ragazze della parrocchia e del territorio. Gli incontri settimanali propongono riflessioni su temi di attualità, spiritualità, servizio e cultura, con ospiti, film, libri e discussioni. Il gruppo organizza anche weekend di ritiro, uscite e iniziative di volontariato. È un luogo dove stare insieme e interrogarsi su ciò che conta davvero.",
        ordine: 5,
      },
      {
        titolo: "Pellegrinaggi",
        quando: "Primavera e autunno · date da definire ogni anno",
        target: "Tutta la comunità parrocchiale",
        descrizione: "La parrocchia organizza ogni anno uno o più pellegrinaggi verso mete devozionali del territorio ligure e piemontese, tra cui santuari mariani e luoghi della tradizione cristiana locale. I pellegrinaggi sono occasioni di preghiera comunitaria, di cammino spirituale e di fraternità. Sono aperti a tutti i fedeli, famiglie comprese, e vengono organizzati con mezzi di trasporto dedicati per chi non può camminare a lungo.",
        ordine: 6,
      },
    ],
  });

  // -------------------- UTENTE ADMIN --------------------
  const passwordHash = await bcrypt.hash("parroco123", 10);
  await prisma.utente.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password_hash: passwordHash,
      email: "parrocchia.taggia@example.com",
    },
  });

  console.log("Seed completato!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
