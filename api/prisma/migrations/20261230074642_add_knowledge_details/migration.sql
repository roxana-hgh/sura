-- CreateEnum
CREATE TYPE "KnowledgeType" AS ENUM ('word', 'phrase', 'sentence');

-- CreateEnum
CREATE TYPE "PartOfSpeech" AS ENUM ('noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'determiner', 'interjection');

-- AlterTable
ALTER TABLE "knowledge_items" ADD COLUMN     "language" TEXT NOT NULL DEFAULT 'en',
ADD COLUMN     "level" "CefrLevel",
ADD COLUMN     "partOfSpeech" "PartOfSpeech",
ADD COLUMN     "pronunciation" TEXT,
ADD COLUMN     "type" "KnowledgeType";
