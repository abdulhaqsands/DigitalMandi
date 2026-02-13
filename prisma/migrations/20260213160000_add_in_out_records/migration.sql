-- CreateEnum (MySQL: use ENUM in column)
-- CreateTable InRecord
CREATE TABLE `InRecord` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `amount` DOUBLE NOT NULL,
    `sourceType` ENUM('ENTRY', 'PARTY_PAYMENT', 'OTHER') NOT NULL,
    `entryId` INTEGER NULL,
    `partyId` INTEGER NULL,
    `bankPartyId` INTEGER NULL,
    `nameOrNote` VARCHAR(191) NULL,
    `note` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `InRecord_entryId_key`(`entryId`),
    INDEX `InRecord_createdAt_idx`(`createdAt`),
    INDEX `InRecord_partyId_idx`(`partyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable OutRecord
CREATE TABLE `OutRecord` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `amount` DOUBLE NOT NULL,
    `type` ENUM('BANK_DEPOSIT', 'PARTY_REPAY', 'EXPENSE') NOT NULL,
    `partyId` INTEGER NULL,
    `bankPartyId` INTEGER NULL,
    `title` VARCHAR(191) NULL,
    `nameOrNote` VARCHAR(191) NULL,
    `note` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `OutRecord_createdAt_idx`(`createdAt`),
    INDEX `OutRecord_partyId_idx`(`partyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey InRecord
ALTER TABLE `InRecord` ADD CONSTRAINT `InRecord_entryId_fkey` FOREIGN KEY (`entryId`) REFERENCES `Entry`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `InRecord` ADD CONSTRAINT `InRecord_partyId_fkey` FOREIGN KEY (`partyId`) REFERENCES `Party`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey OutRecord
ALTER TABLE `OutRecord` ADD CONSTRAINT `OutRecord_partyId_fkey` FOREIGN KEY (`partyId`) REFERENCES `Party`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
