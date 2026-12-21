ALTER TABLE "deals" ALTER COLUMN "actual_close_date" SET DEFAULT null;--> statement-breakpoint
CREATE INDEX "deals_org_idx" ON "deals" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "deals_org_assigned_idx" ON "deals" USING btree ("organization_id","assigned_to");--> statement-breakpoint
CREATE INDEX "deals_org_stage_idx" ON "deals" USING btree ("organization_id","stage");--> statement-breakpoint
CREATE INDEX "deals_expected_close_date_idx" ON "deals" USING btree ("expected_close_date");--> statement-breakpoint
CREATE INDEX "deals_actual_close_date_idx" ON "deals" USING btree ("actual_close_date");