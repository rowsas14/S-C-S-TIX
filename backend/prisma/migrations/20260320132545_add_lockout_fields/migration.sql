/*
  Warnings:

  - You are about to drop the column `created_by` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `users` DROP COLUMN `created_by`,
    ADD COLUMN `assigned_by` INTEGER NULL,
    ADD COLUMN `failed_attempts` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `lockout_until` DATETIME(3) NULL;
