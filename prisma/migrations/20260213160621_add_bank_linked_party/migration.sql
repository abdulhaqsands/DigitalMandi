-- AlterTable
ALTER TABLE `Party` ADD COLUMN `linkedPartyId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Party` ADD CONSTRAINT `Party_linkedPartyId_fkey` FOREIGN KEY (`linkedPartyId`) REFERENCES `Party`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
