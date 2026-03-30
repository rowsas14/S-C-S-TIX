/*
  Warnings:

  - The primary key for the `outlet_pricing` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `valid_from` on the `outlet_pricing` table. All the data in the column will be lost.
  - You are about to drop the column `valid_to` on the `outlet_pricing` table. All the data in the column will be lost.
  - You are about to drop the column `promo_code` on the `promotions` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[outlet_id,product_id,variant_id]` on the table `outlet_pricing` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[code]` on the table `promotions` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `created_by` to the `cash_movements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id` to the `outlet_pricing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `outlet_pricing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `outlet_id` to the `stock_movements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `product_id` to the `stock_movements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `product_id` to the `stock_transfers` table without a default value. This is not possible if the table is not empty.
  - Made the column `product_id` on table `stocktake_lines` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `created_by` to the `stocktakes` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `cash_movements` ADD COLUMN `created_by` INTEGER NOT NULL,
    ADD COLUMN `reason` TEXT NULL;

-- AlterTable
ALTER TABLE `categories` ADD COLUMN `image_url` TEXT NULL;

-- AlterTable
ALTER TABLE `inventory` ADD COLUMN `reorder_level` DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `outlet_pricing` DROP PRIMARY KEY,
    DROP COLUMN `valid_from`,
    DROP COLUMN `valid_to`,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD COLUMN `updated_at` DATETIME(3) NOT NULL,
    ADD COLUMN `variant_id` INTEGER NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `product_variants` ADD COLUMN `image_url` TEXT NULL,
    ADD COLUMN `is_limited` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `is_returnable` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE `products` ADD COLUMN `cost_price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `description` TEXT NULL,
    ADD COLUMN `has_serial` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `image_url` VARCHAR(191) NULL,
    ADD COLUMN `is_limited` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `is_returnable` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `short_description` TEXT NULL,
    ADD COLUMN `vat_rate_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `promotions` DROP COLUMN `promo_code`,
    ADD COLUMN `code` VARCHAR(191) NULL,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `created_by` INTEGER NULL,
    ADD COLUMN `min_order_value` DECIMAL(10, 2) NULL,
    ADD COLUMN `product_id` INTEGER NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'active';

-- AlterTable
ALTER TABLE `returns` ADD COLUMN `action` VARCHAR(191) NOT NULL DEFAULT 'refund',
    ADD COLUMN `cashier_id` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `outlet_id` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `reason` TEXT NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'completed',
    ADD COLUMN `till_session_id` INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE `sale_discounts` ADD COLUMN `promo_id` INTEGER NULL,
    ADD COLUMN `reason` TEXT NULL;

-- AlterTable
ALTER TABLE `sale_lines` ADD COLUMN `net_price` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `vat_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `vat_rate_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `sales` ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'completed';

-- AlterTable
ALTER TABLE `stock_movements` ADD COLUMN `outlet_id` INTEGER NOT NULL,
    ADD COLUMN `product_id` INTEGER NOT NULL,
    ADD COLUMN `variant_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `stock_transfers` ADD COLUMN `product_id` INTEGER NOT NULL,
    ADD COLUMN `variant_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `stocktake_lines` MODIFY `product_id` INTEGER NOT NULL,
    MODIFY `expected_qty` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    MODIFY `counted_qty` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    MODIFY `variance` DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `stocktakes` ADD COLUMN `completed_at` DATETIME(3) NULL,
    ADD COLUMN `completed_by` INTEGER NULL,
    ADD COLUMN `created_by` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `promotion_requests` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(191) NOT NULL,
    `product_id` INTEGER NULL,
    `variant_id` INTEGER NULL,
    `discount_type` VARCHAR(191) NOT NULL,
    `discount_value` DECIMAL(10, 2) NOT NULL,
    `reference_value` DECIMAL(10, 2) NULL,
    `quantity` DECIMAL(10, 2) NULL,
    `cart_data` JSON NULL,
    `reason` VARCHAR(191) NOT NULL,
    `notes` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `requested_by` INTEGER NOT NULL,
    `resolved_by` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `resolved_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exchanges` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `exchange_ref` VARCHAR(191) NOT NULL,
    `return_id` INTEGER NOT NULL,
    `outlet_id` INTEGER NOT NULL,
    `till_session_id` INTEGER NOT NULL,
    `cashier_id` INTEGER NOT NULL,
    `balance_due` DECIMAL(10, 2) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `exchanges_exchange_ref_key`(`exchange_ref`),
    UNIQUE INDEX `exchanges_return_id_key`(`return_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exchange_lines` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `exchange_id` INTEGER NOT NULL,
    `product_id` INTEGER NOT NULL,
    `variant_id` INTEGER NULL,
    `qty` DECIMAL(10, 2) NOT NULL,
    `unit_price` DECIMAL(10, 2) NOT NULL,
    `line_total` DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exchange_payments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `exchange_id` INTEGER NOT NULL,
    `method` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vat_rates` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `rate_percent` DECIMAL(5, 2) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `outlet_pricing_outlet_id_product_id_variant_id_key` ON `outlet_pricing`(`outlet_id`, `product_id`, `variant_id`);

-- CreateIndex
CREATE UNIQUE INDEX `promotions_code_key` ON `promotions`(`code`);

-- AddForeignKey
ALTER TABLE `products` ADD CONSTRAINT `products_vat_rate_id_fkey` FOREIGN KEY (`vat_rate_id`) REFERENCES `vat_rates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_outlet_id_fkey` FOREIGN KEY (`outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_transfers` ADD CONSTRAINT `stock_transfers_from_outlet_id_fkey` FOREIGN KEY (`from_outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_transfers` ADD CONSTRAINT `stock_transfers_to_outlet_id_fkey` FOREIGN KEY (`to_outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_transfers` ADD CONSTRAINT `stock_transfers_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_transfers` ADD CONSTRAINT `stock_transfers_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stocktakes` ADD CONSTRAINT `stocktakes_outlet_id_fkey` FOREIGN KEY (`outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stocktake_lines` ADD CONSTRAINT `stocktake_lines_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stocktake_lines` ADD CONSTRAINT `stocktake_lines_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `till_sessions` ADD CONSTRAINT `till_sessions_opened_by_fkey` FOREIGN KEY (`opened_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `till_sessions` ADD CONSTRAINT `till_sessions_closed_by_fkey` FOREIGN KEY (`closed_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sale_lines` ADD CONSTRAINT `sale_lines_vat_rate_id_fkey` FOREIGN KEY (`vat_rate_id`) REFERENCES `vat_rates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `outlet_pricing` ADD CONSTRAINT `outlet_pricing_outlet_id_fkey` FOREIGN KEY (`outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `outlet_pricing` ADD CONSTRAINT `outlet_pricing_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `outlet_pricing` ADD CONSTRAINT `outlet_pricing_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotion_requests` ADD CONSTRAINT `promotion_requests_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotion_requests` ADD CONSTRAINT `promotion_requests_resolved_by_fkey` FOREIGN KEY (`resolved_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotion_requests` ADD CONSTRAINT `promotion_requests_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `promotion_requests` ADD CONSTRAINT `promotion_requests_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `returns` ADD CONSTRAINT `returns_outlet_id_fkey` FOREIGN KEY (`outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `returns` ADD CONSTRAINT `returns_till_session_id_fkey` FOREIGN KEY (`till_session_id`) REFERENCES `till_sessions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchanges` ADD CONSTRAINT `exchanges_return_id_fkey` FOREIGN KEY (`return_id`) REFERENCES `returns`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchanges` ADD CONSTRAINT `exchanges_outlet_id_fkey` FOREIGN KEY (`outlet_id`) REFERENCES `outlets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchanges` ADD CONSTRAINT `exchanges_till_session_id_fkey` FOREIGN KEY (`till_session_id`) REFERENCES `till_sessions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_lines` ADD CONSTRAINT `exchange_lines_exchange_id_fkey` FOREIGN KEY (`exchange_id`) REFERENCES `exchanges`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_lines` ADD CONSTRAINT `exchange_lines_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_lines` ADD CONSTRAINT `exchange_lines_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `exchange_payments` ADD CONSTRAINT `exchange_payments_exchange_id_fkey` FOREIGN KEY (`exchange_id`) REFERENCES `exchanges`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
