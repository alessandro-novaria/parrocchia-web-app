-- CreateTable
CREATE TABLE "ResetToken" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "scadenza" TIMESTAMP(3) NOT NULL,
    "usato" BOOLEAN NOT NULL DEFAULT false,
    "utente_id" INTEGER NOT NULL,

    CONSTRAINT "ResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ResetToken_token_key" ON "ResetToken"("token");

-- AddForeignKey
ALTER TABLE "ResetToken" ADD CONSTRAINT "ResetToken_utente_id_fkey" FOREIGN KEY ("utente_id") REFERENCES "Utente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
