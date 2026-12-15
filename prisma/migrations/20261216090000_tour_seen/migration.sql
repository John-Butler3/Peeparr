-- The first-run walkthrough only ever starts by itself once per account.
ALTER TABLE "AdminUser" ADD COLUMN "tourSeenAt" TIMESTAMP(3);
