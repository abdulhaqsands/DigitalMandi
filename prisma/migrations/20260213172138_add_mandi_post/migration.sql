-- CreateTable
CREATE TABLE `MandiPost` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `artiId` VARCHAR(191) NOT NULL,
    `productId` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `pricePerMun` DOUBLE NOT NULL,
    `quantity` DOUBLE NULL,
    `unit` VARCHAR(191) NULL DEFAULT 'mun',
    `description` TEXT NULL,
    `expiryDate` DATETIME(3) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
    `contactPhone` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `MandiPost_productId_idx`(`productId`),
    INDEX `MandiPost_artiId_idx`(`artiId`),
    INDEX `MandiPost_status_idx`(`status`),
    INDEX `MandiPost_expiryDate_idx`(`expiryDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MandiPost` ADD CONSTRAINT `MandiPost_artiId_fkey` FOREIGN KEY (`artiId`) REFERENCES `Arti`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MandiPost` ADD CONSTRAINT `MandiPost_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
