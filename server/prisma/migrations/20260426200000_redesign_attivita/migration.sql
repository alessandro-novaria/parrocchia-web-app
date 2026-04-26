-- Aggiunta nuove colonne
ALTER TABLE "Attivita" ADD COLUMN "slug" TEXT;
ALTER TABLE "Attivita" ADD COLUMN "durata" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Attivita" ADD COLUMN "per_chi" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Attivita" ADD COLUMN "immagine" TEXT;
ALTER TABLE "Attivita" ADD COLUMN "sfondo" TEXT;

-- Copia i dati vecchi nelle nuove colonne
UPDATE "Attivita" SET "durata" = "quando", "per_chi" = "target";

-- Rimozione colonne vecchie
ALTER TABLE "Attivita" DROP COLUMN "quando";
ALTER TABLE "Attivita" DROP COLUMN "target";

-- Indice univoco sullo slug (nullable: i NULL non violano l'unicità)
CREATE UNIQUE INDEX "Attivita_slug_key" ON "Attivita"("slug");
