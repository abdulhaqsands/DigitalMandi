-- AlterTable
ALTER TABLE `Arti` ADD COLUMN `partyId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Arti_partyId_key` ON `Arti`(`partyId`);

-- AddForeignKey
ALTER TABLE `Arti` ADD CONSTRAINT `Arti_partyId_fkey` FOREIGN KEY (`partyId`) REFERENCES `Party`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
