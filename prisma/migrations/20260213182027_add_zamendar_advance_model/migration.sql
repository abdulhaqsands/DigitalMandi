-- CreateTable
CREATE TABLE `ZamendarAdvance` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `zamendarId` INTEGER NOT NULL,
    `fromPartyId` INTEGER NOT NULL,
    `amount` DOUBLE NOT NULL,
    `note` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ZamendarAdvance_zamendarId_idx`(`zamendarId`),
    INDEX `ZamendarAdvance_fromPartyId_idx`(`fromPartyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ZamendarAdvance` ADD CONSTRAINT `ZamendarAdvance_zamendarId_fkey` FOREIGN KEY (`zamendarId`) REFERENCES `Party`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ZamendarAdvance` ADD CONSTRAINT `ZamendarAdvance_fromPartyId_fkey` FOREIGN KEY (`fromPartyId`) REFERENCES `Party`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
