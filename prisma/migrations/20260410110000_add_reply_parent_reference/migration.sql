-- AlterTable
ALTER TABLE "replies" ADD COLUMN "parent_reply_id" INTEGER;

-- CreateIndex
CREATE INDEX "replies_thread_id_parent_reply_id_idx" ON "replies"("thread_id", "parent_reply_id");

-- AddForeignKey
ALTER TABLE "replies" ADD CONSTRAINT "replies_parent_reply_id_fkey" FOREIGN KEY ("parent_reply_id") REFERENCES "replies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
