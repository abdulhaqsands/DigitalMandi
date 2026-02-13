-- AlterTable
ALTER TABLE `OutRecord` ADD COLUMN `fromPartyId` INTEGER NULL;

-- CreateIndex
CREATE INDEX `OutRecord_fromPartyId_idx` ON `OutRecord`(`fromPartyId`);

-- AddForeignKey
ALTER TABLE `OutRecord` ADD CONSTRAINT `OutRecord_fromPartyId_fkey` FOREIGN KEY (`fromPartyId`) REFERENCES `Party`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
