import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Inizio seed...");

  // -------------------- HERO --------------------
  await prisma.hero.upsert({
    where: { id: 1 },
    update: {
      titolo: "Chiesa Parrocchiale dei Santi Giacomo e Filippo",
      sottotitolo: "Taggia, Liguria",
      immagine: "/img/1777653032775-56921313.jpg",
      testo_bottone: "Esplora la storia e le opere",
      descrizione: "<p></p>",
    },
    create: {
      titolo: "Chiesa Parrocchiale dei Santi Giacomo e Filippo",
      sottotitolo: "Taggia, Liguria",
      immagine: "/img/1777653032775-56921313.jpg",
      testo_bottone: "Esplora la storia e le opere",
      descrizione: "<p></p>",
    },
  });

  // -------------------- INFO CHIESA --------------------
  await prisma.infoChiesa.upsert({
    where: { id: 1 },
    update: {
      nome: "Chiesa Parrocchiale dei Santi Giacomo e Filippo",
      indirizzo: "Via Cardinal Gastaldi, 18018 Taggia IM",
      telefono: "0184 475176",
      anno_inaugurazione: "1675",
      stile: "Romanico",
      provincia: "Imperia",
      latitudine: 43.8606473,
      longitudine: 7.8522921,
      planimetria_path: "/img/1780061842395-404131888.svg",
      planimetria_dimensione: 300,
      planimetria_orizzontale: false,
    },
    create: {
      nome: "Chiesa Parrocchiale dei Santi Giacomo e Filippo",
      indirizzo: "Via Cardinal Gastaldi, 18018 Taggia IM",
      telefono: "0184 475176",
      anno_inaugurazione: "1675",
      stile: "Romanico",
      provincia: "Imperia",
      latitudine: 43.8606473,
      longitudine: 7.8522921,
      planimetria_path: "/img/1780061842395-404131888.svg",
      planimetria_dimensione: 300,
      planimetria_orizzontale: false,
    },
  });

  // -------------------- ORARI DI APERTURA --------------------
  await prisma.orarioApertura.deleteMany();
  await prisma.orarioApertura.createMany({
    data: [
      { giorno: "Lunedì",    ore: "6:30 - 18:30" },
      { giorno: "Martedì",   ore: "6:30 - 18:30" },
      { giorno: "Mercoledì", ore: "6:30 - 18:30" },
      { giorno: "Giovedì",   ore: "6:30 - 18:30" },
      { giorno: "Venerdì",   ore: "6:30 - 18:30" },
      { giorno: "Sabato",    ore: "6:30 - 18:30" },
      { giorno: "Domenica",  ore: "8:30 - 18:30" },
    ],
  });

  // -------------------- CARD ORARI --------------------
  const cardMesse = await prisma.cardOrario.upsert({
    where: { id: 1 },
    update: { titolo: "Orario Sante Messe", ordine: 1 },
    create: { titolo: "Orario Sante Messe", ordine: 1 },
  });
  await prisma.rigaOrario.deleteMany({ where: { card_id: cardMesse.id } });
  await prisma.rigaOrario.createMany({
    data: [
      { nome: "Giorni feriali",   fascia_oraria: "08:30 · 18:30 (sospesa in luglio e agosto)", ordine: 1, card_id: cardMesse.id },
      { nome: "Giorni prefestivi", fascia_oraria: "17:00 · 18:30",                             ordine: 2, card_id: cardMesse.id },
      { nome: "Giorni festivi",   fascia_oraria: "08:30 · 10:30 · 18:30",                      ordine: 3, card_id: cardMesse.id },
    ],
  });

  const cardCelebrazioni = await prisma.cardOrario.upsert({
    where: { id: 2 },
    update: { titolo: "Altre Celebrazioni", ordine: 2 },
    create: { titolo: "Altre Celebrazioni", ordine: 2 },
  });
  await prisma.rigaOrario.deleteMany({ where: { card_id: cardCelebrazioni.id } });
  await prisma.rigaOrario.createMany({
    data: [
      { nome: "Preghiera delle Lodi",   fascia_oraria: "Lun – Sab · 08:15", ordine: 1, card_id: cardCelebrazioni.id },
      { nome: "Adorazione Eucaristica", fascia_oraria: "Giovedì · 17:30",   ordine: 2, card_id: cardCelebrazioni.id },
    ],
  });

  const cardConfessioni = await prisma.cardOrario.upsert({
    where: { id: 3 },
    update: { titolo: "Confessioni", ordine: 3 },
    create: { titolo: "Confessioni", ordine: 3 },
  });
  await prisma.rigaOrario.deleteMany({ where: { card_id: cardConfessioni.id } });
  await prisma.rigaOrario.createMany({
    data: [
      { nome: "Don Jean Marie – Giovedì", fascia_oraria: "20:30 – 21:30", ordine: 1, card_id: cardConfessioni.id },
      { nome: "Don Jean Marie – Sabato",  fascia_oraria: "10:00 – 11:00", ordine: 2, card_id: cardConfessioni.id },
    ],
  });

  // -------------------- PAGINA CHIESA --------------------
  const descrizioneChiesa = `<p><span style="font-family: Georgia, serif; color: rgb(34, 34, 34);">La Chiesa parrocchiale dei Santi Giacomo e Filippo si presenta, oggi, come il risultato del profondo aggiornamento operato su di una più antica fabbrica medievale, avvenuto sullo scorcio del XVII secolo. Già costruito ai margini dell'abitato tardo-medievale sullo stesso sito ove sorge tuttora, il vecchio edificio aveva la medesima intitolazione ai Santi Apostoli, intitolazione arcaica, frutto forse di una scelta effettuata al tempo della prima cristianizzazione del Ponente Ligure.</span></p><p>La costruzione, di ragguardevoli dimensioni e munita di una semplificata facciata, era scandita in tre navate. La volumetria imponente giustificherebbe altresì la presenza di un collegio di canonici, attestato a Taggia dai documenti d'archivio, collegio all'origine anche della fondazione dell'Ospedale di carità nel 1212.</p><p>Alcuni elementi di questa fase costruttiva più antica sono tuttora conservati in chiesa, mentre pochissimi altri furono poi ricollocati nel tessuto urbano, seppure in maniera decontestualizzata. L'edificio, nella sua fase quattrocentesca, per le sue caratteristiche di sobrietà e rigorosa lavorazione della pietra, poteva essere riferito a maestranze lombarde, già ben attestate nel Ponente della Liguria in quegli anni. La copertura del tetto in legno e lamina di pietra, la tipica separazione degli ingressi e degli spazi dedicati a uomini e donne, nonché la presenza di numerose cappelle dall'intitolazione quasi identica a quella attuale, ne risultano le caratteristiche salienti evidenziate dai documenti d'archivio.</p><p>A seguito delle nuove disposizioni cultuali scaturite dal Concilio di Trento (1542-1563) applicate ovunque con rigore, anche nella chiesa parrocchiale di Taggia si attuarono diversi lavori di sistemazione, così divenuti necessari. La radicale ricostruzione in forme barocche si allineò ai fermenti di rinnovamento che attraversarono tutta la Liguria nel Seicento, espressa e giustificata da un contemporaneo fiorire di nuovi cantieri un po' in tutti i paesi. Principale sostenitore e finanziatore della nuova fabbrica, inaugurata il 23 maggio 1675, fu il Cardinale Gastaldi, membro della curia Pontificia come Cardinale di Santa Prudenziana e Santa Anastasia.</p><p>Secondo quanto ipotizzato dal professor Fulvio Cervini, il nobile e religioso mecenate tabiese avrebbe individuato nell'architetto romano Giuseppe Arcucci la figura professionale adatta alla progettazione della nuova parrocchiale, che sarà comunque messa in opera dal capomastro Girolamo Arlotti di Riva (quest'ultimo attivo a Taggia anche per il cantiere della chiesa della Santissima Trinità nel 1690). Dal nuovo cantiere emerse un edificio dalla volumetria paragonabile all'antico, forse maggiorato in larghezza verso il lato sinistro della piazza. La facciata, di gusto rigoroso, che tuttora si staglia imponente a chiudere ad est l'intima piazza antistante la parrocchiale, è composta di due ordini di lesene e provvista in alto di un timpano regolare; ospita, inoltre, la lapide in ricordo del munifico Cardinale Gastaldi. Tre portali in marmo bianco venato danno accesso alla chiesa.</p><p>L'interno si rivela un'ampia aula unica rettangolare con accentuato presbiterio; lungo ciascun lato si aprono sette cappelle con frontespizio arcuato o architravato (secondo un ritmo serliano), separate da lesene binate e introdotte da balaustra. Nelle lunette della volta a botte ampie finestre garantiscono l'approvvigionamento di luce. I documenti d'archivio riferiscono che nei secoli il patrimonio di terre, rendite, paramenti e oggetti relativi al culto, i donativi amministrati dal collegio dei canonici, si fecero davvero ingenti. Le famiglie tabiesi più facoltose facevano a gara per testimoniare la propria fede anche attraverso lasciti importanti. Col tempo, la chiesa già di notevoli dimensioni, risulterà addirittura incapace di contenere la popolazione dei fedeli. Esattamente sotto l'edificio si ricavò lo spazio dedicato al cimitero (sepolture per i sacerdoti e i chierici, il popolo minuto, famiglie nobili, etc).</p>`;

  await prisma.paginaChiesa.upsert({
    where: { id: 1 },
    update: { titolo: "Le Chiesa e le opere", sottotitolo: "Chiesa Parrocchiale dei Santi Giacomo e Filippo · Taggia", descrizione: descrizioneChiesa },
    create: { titolo: "Le Chiesa e le opere", sottotitolo: "Chiesa Parrocchiale dei Santi Giacomo e Filippo · Taggia", descrizione: descrizioneChiesa },
  });

  // -------------------- PAGINA ATTIVITA --------------------
  const descrizioneAttivita = `<p>La parrocchia è molto più di un luogo di culto: è una comunità viva, un punto di riferimento dove persone di ogni età possono incontrarsi, crescere e condividere un cammino comune. Le attività parrocchiali nascono proprio da questo desiderio: offrire occasioni concrete di partecipazione, formazione, servizio e fraternità, affinché ciascuno possa sentirsi parte integrante della vita comunitaria.</p><p>Ogni proposta rappresenta un'opportunità per vivere la fede in modo autentico e quotidiano, non soltanto attraverso la preghiera e la celebrazione, ma anche mediante l'incontro con gli altri, il dialogo, la collaborazione e l'impegno reciproco. La parrocchia diventa così uno spazio aperto, accogliente e dinamico, dove ognuno può trovare il proprio posto e mettere a disposizione i propri talenti.</p><p>Le attività sono pensate per accompagnare le diverse fasi della vita, rispondendo ai bisogni di bambini, ragazzi, giovani, adulti e famiglie. Sono occasioni preziose per costruire relazioni sincere, rafforzare il senso di appartenenza e crescere insieme, in un clima di ascolto, condivisione e solidarietà.</p><p>Partecipare alla vita parrocchiale significa entrare in una rete di relazioni autentiche, in cui ciascuno è accolto, valorizzato e sostenuto. È un invito a vivere la comunità non come semplici spettatori, ma come protagonisti attivi, contribuendo con la propria presenza, il proprio entusiasmo e il proprio servizio.</p><p>Attraverso le sue attività, la parrocchia desidera essere una casa aperta a tutti: un luogo in cui sentirsi accolti, un ambiente in cui crescere umanamente e spiritualmente, e una comunità capace di camminare insieme, sostenendosi reciprocamente nel percorso della vita e della fede.</p>`;

  await prisma.paginaAttivita.upsert({
    where: { id: 1 },
    update: { titolo: "Attività Parrocchiali", sottotitolo: "La vita della nostra comunità", descrizione: descrizioneAttivita },
    create: { titolo: "Attività Parrocchiali", sottotitolo: "La vita della nostra comunità", descrizione: descrizioneAttivita },
  });

  // -------------------- OPERE --------------------
  const descrizioneSanBenedetto = `<p>Fondata agli albori del XV secolo da committenza privata, divenne presto il luogo della devozione comunitaria di Taggia, in quanto riferita al Santo protettore Benedetto Revelli.</p><p>Vescovo di Albenga e autore, secondo le intenzioni popolari, di numerosi interventi salvifici nei confronti della città, Benedetto guadagnò un vastissimo seguito popolare. Ne sono testimonianza gli imponenti festeggiamenti in corso ogni anno a febbraio: nella notte dei fuochi e dei furgari si ricordano i tempi barbari degli assalti pirateschi; nel giorno del corteo storico si riporta in scena l'istituzione della tradizionale processione religiosa ex-voto. Nel 1625 infatti, durante la guerra dei trent'anni, a seguito della salvezza garantita da San Benedetto in occasione di un attacco di truppe franco-sabaude, si decise la processione di ringraziamento tuttora in vigore.</p><p>Il ruolo comunitario "di altare civico" della cappella di San Benedetto è annunciato dalla balaustra, abbellita da angeli, che si protende nella navata. L'altare, messo in opera da Giovanni Filippo Marvaldi nel 1733, si rivela all'esame una manifattura preziosa e aggiornata, con un largo uso di marmo, alabastro e stucchi.</p><p>La pala, opera di un ignoto pittore ligure della fine del seicento, raffigura i Santi Benedetto Revelli, Domenico e Francesco Saverio. La presenza di San Domenico accanto a quella del titolare della cappella è giustificata dalla secolare presenza dell'ordine dei padri predicatori a Taggia. Francesco Saverio fu oggetto di particolare devozione da parte della munifica famiglia Lercari (testimoniata anche in altri modi in altrettanti luoghi della città, come l'istituzione della chiesa omonima in Reg. Levà, o la scelta pittorica di tematiche di stringente attinenza alla figura di Francesco Saverio nella chiesa della Santissima Trinità, di nuovo largamente finanziata dalla stessa famiglia).</p><p>La cappella ospita anche il dipinto, anch'esso di pittore ligure ignoto, dedicato ai santi protettori dei muratori e scalpellini Santi Quattro Coronati, la cui devozione venne associata all'altare nel XVIII secolo.</p><p>Si conservano qui alcuni importanti oggetti di culto: l'urna reliquiario in argento e vetro per il corpo di San Benedetto; due reliquiari a busto tradizionalmente attribuiti alivello locale a Salvatore Revelli, scultore tabiese del primo '800 assurto ad una certa fama anche nell'ambito romano e localmente celebrato.</p>`;

  const opera1 = await prisma.opera.upsert({
    where: { qr_slug: "cappella-san-benedetto-revelli" },
    update: {
      titolo: "CAPPELLA DI SAN BENEDETTO REVELLI",
      sottotitolo: "XV secolo · Giovanni Filippo Marvaldi",
      immagine: "/img/1777652692567-209918303.jpg",
      descrizione: descrizioneSanBenedetto,
      mappa_x: 76,
      mappa_y: 149,
      ordine: 2,
    },
    create: {
      titolo: "CAPPELLA DI SAN BENEDETTO REVELLI",
      sottotitolo: "XV secolo · Giovanni Filippo Marvaldi",
      immagine: "/img/1777652692567-209918303.jpg",
      descrizione: descrizioneSanBenedetto,
      qr_slug: "cappella-san-benedetto-revelli",
      mappa_x: 76,
      mappa_y: 149,
      ordine: 2,
      domande: {
        create: [
          { testo: "Chi ha commissionato la cappella?",      risposta: "La cappella fu fondata agli albori del XV secolo da committenza privata, diventando presto luogo di devozione comunitaria di Taggia in quanto riferita al Santo protettore Benedetto Revelli." },
          { testo: "Cosa raffigura la pala d'altare?",       risposta: "La pala, opera di un ignoto pittore ligure della fine del Seicento, raffigura i Santi Benedetto Revelli, Domenico e Francesco Saverio." },
          { testo: "Perché San Francesco Saverio è presente?", risposta: "Francesco Saverio fu oggetto di particolare devozione da parte della munifica famiglia Lercari, che finanziò largamente la cappella e diversi altri luoghi sacri della città." },
        ],
      },
    },
  });

  await prisma.infoOpera.deleteMany({ where: { opera_id: opera1.id } });
  await prisma.infoOpera.createMany({
    data: [
      { nome: "Autore",     valore: "Giovanni Filippo Marvaldi",              ordine: 0, opera_id: opera1.id },
      { nome: "Periodo",    valore: "XV secolo",                              ordine: 1, opera_id: opera1.id },
      { nome: "Anno",       valore: "1625 / 1733",                            ordine: 2, opera_id: opera1.id },
      { nome: "Dimensioni", valore: "246 × 243 cm",                           ordine: 3, opera_id: opera1.id },
      { nome: "Ubicazione", valore: "Santuario della Madonna Miracolosa, Taggia", ordine: 4, opera_id: opera1.id },
    ],
  });

  const descrizioneSantiAndrea = `<p>Fondata nel 1578 ed inizialmente dedicata al solo Sant'Andrea, vide aggiungersi la devozione a San Giuseppe da parte della compagnia dei moribondi, seguita nel 1579 da quella a Sant'Eligio patrono dei mulattieri e maniscalchi; quest'ultimo, venerato a livello locale col nome di Sant'Alò, era celebrato con una benedizione, da parte del parroco, agli animali da soma cui seguiva una corsa detta "dei Barberi" lungo le vie cittadine.</p><p>Al centro dell'altare, si trova l'ancona di Maurizio Carrega Madonna con Gesù Bambino e Santi Andrea, Giuseppe e Eligio del 1785: questa si colloca perfettamente nella produzione del pittore portorino, buon interprete del gusto barocco classico romano, amato dalla committenza tabiese sullo scorcio del XVIII secolo. Dalla sua bottega furono poi eseguiti, verosimilmente negli stessi anni, i due dipinti laterali a corredo della cappella: il Matrimonio della Vergine e L'incontro di Maria e Giuseppe.</p>`;

  const opera2 = await prisma.opera.upsert({
    where: { qr_slug: "cappella-santi-andrea-giuseppe-eligio" },
    update: {
      titolo: "CAPPELLA DEI SANTI ANDREA, GIUSEPPE E ELIGIO",
      sottotitolo: "XVI–XVIII secolo · Maurizio Carrega",
      immagine: "/img/1777652997296-224313043.jpg",
      descrizione: descrizioneSantiAndrea,
      mappa_x: 123,
      mappa_y: 329,
      ordine: 0,
    },
    create: {
      titolo: "CAPPELLA DEI SANTI ANDREA, GIUSEPPE E ELIGIO",
      sottotitolo: "XVI–XVIII secolo · Maurizio Carrega",
      immagine: "/img/1777652997296-224313043.jpg",
      descrizione: descrizioneSantiAndrea,
      qr_slug: "cappella-santi-andrea-giuseppe-eligio",
      mappa_x: 123,
      mappa_y: 329,
      ordine: 0,
      domande: {
        create: [
          { testo: "A chi è dedicata la cappella?",      risposta: "La cappella è dedicata ai Santi Andrea, Giuseppe e Eligio. Fondata nel 1578 dedicata al solo Sant'Andrea, vi si aggiunse la devozione a San Giuseppe e poi, nel 1579, a Sant'Eligio, patrono dei mulattieri e maniscalchi, venerato localmente come Sant'Alò." },
          { testo: "Chi ha dipinto l'ancona centrale?",  risposta: "L'ancona centrale è opera di Maurizio Carrega del 1785, pittore portorino buon interprete del gusto barocco classico romano, molto amato dalla committenza tabiese nel XVIII secolo." },
          { testo: "Cosa raffigura il dipinto principale?", risposta: "Il dipinto principale raffigura la Madonna con Gesù Bambino e i Santi Andrea, Giuseppe e Eligio." },
        ],
      },
    },
  });

  await prisma.infoOpera.deleteMany({ where: { opera_id: opera2.id } });
  await prisma.infoOpera.createMany({
    data: [
      { nome: "Autore",     valore: "Maurizio Carrega",                           ordine: 0, opera_id: opera2.id },
      { nome: "Periodo",    valore: "XVI–XVIII secolo",                            ordine: 1, opera_id: opera2.id },
      { nome: "Anno",       valore: "1578 / 1785",                                 ordine: 2, opera_id: opera2.id },
      { nome: "Ubicazione", valore: "Santuario della Madonna Miracolosa, Taggia",  ordine: 3, opera_id: opera2.id },
    ],
  });

  console.log(`Opere create: ${opera1.titolo}, ${opera2.titolo}`);

  // -------------------- ATTIVITA --------------------
  const descrizionePellegrinaggio = `<p>Un pellegrinaggio speciale nei luoghi di San Francesco d'Assisi e Santa Chiara d'Assisi, pensato come occasione di preghiera, riflessione e condivisione comunitaria. Tre giorni immersi nella spiritualità francescana, alla scoperta di uno dei luoghi più significativi della fede cristiana in Italia.</p><p>Il pellegrinaggio ad Assisi offre la possibilità di vivere un'esperienza intensa di fede e fraternità. Attraverso visite guidate, celebrazioni liturgiche e momenti personali di raccoglimento, i partecipanti potranno approfondire il messaggio di semplicità, pace e amore che ancora oggi rende Assisi una meta amata da pellegrini provenienti da tutto il mondo.</p><h3><span style="color: rgb(0, 0, 0); font-size: 24px;"><strong><u>Itinerario</u></strong></span></h3><p><strong>Primo giorno:</strong><br>Partenza in mattinata dalla parrocchia e arrivo ad Assisi nel primo pomeriggio. Sistemazione presso la struttura di accoglienza e prima visita al centro storico. Celebrazione della Santa Messa presso la Basilica di Santa Chiara. Cena e momento di condivisione serale.</p><p><strong>Secondo giorno:</strong><br>Visita alla Basilica di San Francesco d'Assisi, con approfondimento artistico e spirituale. Tempo per la preghiera personale presso la tomba del Santo. Nel pomeriggio, cammino all'Eremo delle Carceri, luogo di silenzio e meditazione immerso nella natura. Rientro in serata.</p><p><strong>Terzo giorno:</strong><br>Celebrazione conclusiva, visita alla Basilica di Santa Maria degli Angeli con la Porziuncola. Tempo libero per visite personali e acquisti. Partenza nel pomeriggio e rientro in serata.</p><p></p><p><span style="font-size: 24px;"><strong><u>Quota di partecipazione</u></strong></span></p><p>La quota comprende viaggio in pullman, pernottamento, pensione completa, visite guidate e assicurazione. Un'occasione preziosa per vivere insieme un cammino di fede, amicizia e scoperta.</p>`;

  const descrizioneCoro = `<p>Il Coro Parrocchiale è una realtà viva e importante della nostra comunità, nata con il desiderio di accompagnare la preghiera attraverso la bellezza della musica e del canto. Animare la liturgia non significa soltanto eseguire dei brani, ma contribuire a creare un clima di raccoglimento, partecipazione e gioia, aiutando l'intera assemblea a vivere più intensamente ogni celebrazione.</p><p>Far parte del coro significa mettere il proprio talento al servizio della comunità, condividendo un'esperienza che unisce arte, fede e fraternità. Ogni prova è un momento di crescita, non solo musicale, ma anche personale e spirituale. Attraverso il canto si impara ad ascoltare gli altri, a collaborare, a creare armonia insieme, proprio come accade nella vita di una comunità.</p><p>Il repertorio comprende canti liturgici tradizionali e moderni, scelti con cura per accompagnare i diversi momenti dell'anno pastorale: dalle celebrazioni ordinarie ai tempi forti come Avvento, Natale, Quaresima e Pasqua. Il coro anima inoltre occasioni speciali come matrimoni, feste patronali, veglie di preghiera e celebrazioni solenni.</p><p>L'attività è aperta a tutti, senza la necessità di una preparazione musicale specifica. Ciò che conta davvero è la disponibilità, l'entusiasmo e il desiderio di partecipare. Ogni voce è preziosa e contribuisce a rendere più bella e coinvolgente la preghiera comunitaria.</p><p>Entrare nel Coro Parrocchiale significa vivere un'esperienza di amicizia, servizio e condivisione, in cui la musica diventa strumento di incontro con Dio e con gli altri. È un cammino che arricchisce il cuore, rafforza il senso di appartenenza e permette di contribuire in modo concreto alla vita della parrocchia.</p><p></p>`;

  await prisma.attivita.deleteMany();
  await prisma.attivita.createMany({
    data: [
      {
        titolo:          "pellegrinaggo assisi 2026",
        slug:            "pellegrinaggi",
        durata:          "12-14 Settembre",
        per_chi:         "Giovani, adulti e famiglie",
        immagine:        "/img/1777213972790-440694494.jpeg",
        immagine_sfondo: "/img/1777213972762-312974723.jpg",
        descrizione:     descrizionePellegrinaggio,
        ordine:          0,
      },
      {
        titolo:          "coro parrocchiale",
        slug:            "coro-parrocchiale",
        durata:          "Annuale da Settembre a Giugno",
        per_chi:         "Ragazzi, giovani e adulti",
        immagine:        "/img/1777653088305-92339964.jpg",
        immagine_sfondo: "/img/1777653088235-534661932.jpg",
        descrizione:     descrizioneCoro,
        ordine:          1,
      },
    ],
  });

  // -------------------- LOGHI --------------------
  await prisma.logo.upsert({
    where: { tipo: "diocesi" },
    update: { percorso: "/img/1778698726063-717922132.svg", dimensione: 250 },
    create: { tipo: "diocesi", percorso: "/img/1778698726063-717922132.svg", dimensione: 250 },
  });

  await prisma.logo.upsert({
    where: { tipo: "chiesa" },
    update: { percorso: "/img/1780556742914-697112670.svg", nome: "Santuario della\nMadonna Miracolosa" },
    create: { tipo: "chiesa", percorso: "/img/1780556742914-697112670.svg", nome: "Santuario della\nMadonna Miracolosa" },
  });

  // -------------------- UTENTE ADMIN --------------------
  await prisma.utente.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password_hash: "",
      email: "parrocchia@example.com",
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
