ALTER TABLE "deals" DROP CONSTRAINT "deals_client_id_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "deals" ADD COLUMN "assigned_to" uuid DEFAULT null;--> statement-breakpoint
ALTER TABLE "deals" ADD COLUMN "actual_close_date" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "deals" ADD CONSTRAINT "deals_assigned_usr_org_id_fk" FOREIGN KEY ("organization_id","assigned_to") REFERENCES "public"."organization_members"("organization_id","user_id") ON DELETE restrict ON UPDATE no action;