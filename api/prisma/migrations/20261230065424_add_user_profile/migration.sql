-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('female', 'male', 'other');

-- CreateEnum
CREATE TYPE "CefrLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "birthYear" INTEGER,
ADD COLUMN     "gender" "Gender",
ADD COLUMN     "level" "CefrLevel";
