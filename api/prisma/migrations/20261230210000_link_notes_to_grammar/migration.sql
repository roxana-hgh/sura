-- CreateTable
CREATE TABLE "_GrammarTopicToNote" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_GrammarTopicToNote_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_GrammarTopicToNote_B_index" ON "_GrammarTopicToNote"("B");

-- AddForeignKey
ALTER TABLE "_GrammarTopicToNote" ADD CONSTRAINT "_GrammarTopicToNote_A_fkey" FOREIGN KEY ("A") REFERENCES "grammar_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GrammarTopicToNote" ADD CONSTRAINT "_GrammarTopicToNote_B_fkey" FOREIGN KEY ("B") REFERENCES "notes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

