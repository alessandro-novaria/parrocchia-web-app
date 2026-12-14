-- AlterTable
ALTER TABLE "Attivita" ALTER COLUMN "descrizione" SET DEFAULT '',
ALTER COLUMN "ordine" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "InfoChiesa" ADD COLUMN     "latitudine" DOUBLE PRECISION,
ADD COLUMN     "longitudine" DOUBLE PRECISION,
ADD COLUMN     "planimetria_dimensione" INTEGER,
ADD COLUMN     "planimetria_orizzontale" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "planimetria_path" TEXT;

-- AlterTable
ALTER TABLE "PaginaAttivita" ADD COLUMN     "descrizione" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "Logo" (
    "id" SERIAL NOT NULL,
    "tipo" TEXT NOT NULL,
    "percorso" TEXT NOT NULL,
    "nome" TEXT,
    "dimensione" INTEGER,
    "dimensione_nome" INTEGER,

    CONSTRAINT "Logo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Logo_tipo_key" ON "Logo"("tipo");
