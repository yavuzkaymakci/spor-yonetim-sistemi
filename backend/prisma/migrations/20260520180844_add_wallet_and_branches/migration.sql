/*
  Warnings:

  - Made the column `timeRange` on table `Package` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Member" ADD COLUMN     "walletBalance" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Package" ADD COLUMN     "branch" TEXT NOT NULL DEFAULT 'Fitness',
ADD COLUMN     "isCampaign" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "timeRange" SET NOT NULL;
