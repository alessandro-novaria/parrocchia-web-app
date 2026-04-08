-- CreateTable
CREATE TABLE "Hero" (
    "id" SERIAL NOT NULL,
    "titolo" TEXT NOT NULL,
    "sottotitolo" TEXT NOT NULL,
    "immagine" TEXT NOT NULL,
    "testo_bottone" TEXT NOT NULL,

    CONSTRAINT "Hero_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfoChiesa" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "indirizzo" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "anno_inaugurazione" TEXT NOT NULL,
    "stile" TEXT NOT NULL,
    "provincia" TEXT NOT NULL,

    CONSTRAINT "InfoChiesa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CardOrario" (
    "id" SERIAL NOT NULL,
    "titolo" TEXT NOT NULL,
    "ordine" INTEGER NOT NULL,

    CONSTRAINT "CardOrario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RigaOrario" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "fascia_oraria" TEXT NOT NULL,
    "ordine" INTEGER NOT NULL,
    "card_id" INTEGER NOT NULL,

    CONSTRAINT "RigaOrario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrarioApertura" (
    "id" SERIAL NOT NULL,
    "giorno" TEXT NOT NULL,
    "ore" TEXT NOT NULL,

    CONSTRAINT "OrarioApertura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaginaChiesa" (
    "id" SERIAL NOT NULL,
    "titolo" TEXT NOT NULL,
    "sottotitolo" TEXT NOT NULL,
    "descrizione" TEXT NOT NULL,

    CONSTRAINT "PaginaChiesa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaginaAttivita" (
    "id" SERIAL NOT NULL,
    "titolo" TEXT NOT NULL,
    "sottotitolo" TEXT NOT NULL,

    CONSTRAINT "PaginaAttivita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Opera" (
    "id" SERIAL NOT NULL,
    "titolo" TEXT NOT NULL,
    "sottotitolo" TEXT,
    "immagine" TEXT NOT NULL,
    "descrizione" TEXT NOT NULL,
    "qr_slug" TEXT NOT NULL,
    "mappa_x" DOUBLE PRECISION,
    "mappa_y" DOUBLE PRECISION,

    CONSTRAINT "Opera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfoOpera" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "valore" TEXT NOT NULL,
    "ordine" INTEGER NOT NULL,
    "opera_id" INTEGER NOT NULL,

    CONSTRAINT "InfoOpera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Domanda" (
    "id" SERIAL NOT NULL,
    "testo" TEXT NOT NULL,
    "risposta" TEXT NOT NULL,
    "opera_id" INTEGER NOT NULL,

    CONSTRAINT "Domanda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attivita" (
    "id" SERIAL NOT NULL,
    "titolo" TEXT NOT NULL,
    "quando" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "descrizione" TEXT NOT NULL,
    "ordine" INTEGER NOT NULL,

    CONSTRAINT "Attivita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Utente" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "email" TEXT NOT NULL,

    CONSTRAINT "Utente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Opera_qr_slug_key" ON "Opera"("qr_slug");

-- CreateIndex
CREATE UNIQUE INDEX "Utente_username_key" ON "Utente"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Utente_email_key" ON "Utente"("email");

-- AddForeignKey
ALTER TABLE "RigaOrario" ADD CONSTRAINT "RigaOrario_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "CardOrario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfoOpera" ADD CONSTRAINT "InfoOpera_opera_id_fkey" FOREIGN KEY ("opera_id") REFERENCES "Opera"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Domanda" ADD CONSTRAINT "Domanda_opera_id_fkey" FOREIGN KEY ("opera_id") REFERENCES "Opera"("id") ON DELETE CASCADE ON UPDATE CASCADE;
