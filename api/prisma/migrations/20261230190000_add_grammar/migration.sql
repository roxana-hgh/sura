-- CreateTable
CREATE TABLE "grammar_categories" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "color" "CategoryColor" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "grammar_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_topics" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "level" "CefrLevel",
    "explanation" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "categoryId" UUID,

    CONSTRAINT "grammar_topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_patterns" (
    "id" UUID NOT NULL,
    "label" TEXT,
    "pattern" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "topicId" UUID NOT NULL,

    CONSTRAINT "grammar_patterns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_usages" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "position" INTEGER NOT NULL,
    "topicId" UUID NOT NULL,

    CONSTRAINT "grammar_usages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grammar_examples" (
    "id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "wrong" TEXT,
    "translation" TEXT,
    "note" TEXT,
    "position" INTEGER NOT NULL,
    "topicId" UUID NOT NULL,
    "usageId" UUID,

    CONSTRAINT "grammar_examples_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "grammar_categories_userId_name_key" ON "grammar_categories"("userId", "name");

-- CreateIndex
CREATE INDEX "grammar_topics_userId_createdAt_idx" ON "grammar_topics"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "grammar_topics_categoryId_idx" ON "grammar_topics"("categoryId");

-- CreateIndex
CREATE INDEX "grammar_patterns_topicId_position_idx" ON "grammar_patterns"("topicId", "position");

-- CreateIndex
CREATE INDEX "grammar_usages_topicId_position_idx" ON "grammar_usages"("topicId", "position");

-- CreateIndex
CREATE INDEX "grammar_examples_topicId_position_idx" ON "grammar_examples"("topicId", "position");

-- CreateIndex
CREATE INDEX "grammar_examples_usageId_idx" ON "grammar_examples"("usageId");

-- AddForeignKey
ALTER TABLE "grammar_categories" ADD CONSTRAINT "grammar_categories_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_topics" ADD CONSTRAINT "grammar_topics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_topics" ADD CONSTRAINT "grammar_topics_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "grammar_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_patterns" ADD CONSTRAINT "grammar_patterns_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "grammar_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_usages" ADD CONSTRAINT "grammar_usages_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "grammar_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_examples" ADD CONSTRAINT "grammar_examples_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "grammar_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grammar_examples" ADD CONSTRAINT "grammar_examples_usageId_fkey" FOREIGN KEY ("usageId") REFERENCES "grammar_usages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
