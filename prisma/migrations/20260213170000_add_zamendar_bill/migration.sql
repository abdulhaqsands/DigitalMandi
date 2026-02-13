-- CreateTable ZamendarBill
CREATE TABLE `ZamendarBill` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `zamendarId` INTEGER NOT NULL,
    `totalBori` DOUBLE NOT NULL,
    `kiraya` DOUBLE NOT NULL DEFAULT 0,
    `mazdori` DOUBLE NOT NULL DEFAULT 0,
    `totalCommission` DOUBLE NOT NULL DEFAULT 0,
    `note` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable ZamendarBillBazgar
CREATE TABLE `ZamendarBillBazgar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `zamendarBillId` INTEGER NOT NULL,
    `bazgarName` VARCHAR(191) NOT NULL,
    `boriCount` DOUBLE NOT NULL,
    `commissionPerBori` DOUBLE NULL,
    `commissionTotal` DOUBLE NOT NULL,
    `note` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ZamendarBillBazgar_zamendarBillId_idx`(`zamendarBillId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ZamendarBill` ADD CONSTRAINT `ZamendarBill_zamendarId_fkey` FOREIGN KEY (`zamendarId`) REFERENCES `Party`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `ZamendarBillBazgar` ADD CONSTRAINT `ZamendarBillBazgar_zamendarBillId_fkey` FOREIGN KEY (`zamendarBillId`) REFERENCES `ZamendarBill`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
