import { sql } from 'drizzle-orm'
import { db } from '../config/database.config'

export async function seedSearchData() {
  await db.execute(sql`
    DO $$
    DECLARE
      v_user_id UUID;
      v_org_id UUID;
      v_member_id UUID;
      v_client_id UUID;
      v_deal_id UUID;
      v_activity_id UUID;

      v_user_ids UUID[] := ARRAY[]::UUID[];
      v_client_ids UUID[] := ARRAY[]::UUID[];
      v_deal_ids UUID[] := ARRAY[]::UUID[];
      v_activity_ids UUID[] := ARRAY[]::UUID[];

      i INT;
    BEGIN

      -- 1. Create demo users
      FOR i IN 1..5 LOOP
        INSERT INTO users (
          full_name,
          email,
          password_hash,
          is_email_verified
        )
        VALUES (
          (ARRAY[
            'Orbit Test User',
            'Ali Ahmed',
            'Ahmed Khan',
            'Sara Malik',
            'Usman Tariq'
          ])[i],
          'orbit.user' || i || '@example.com',
          'DUMMY_HASH_NOT_FOR_LOGIN',
          true
        )
        ON CONFLICT (email)
        DO UPDATE SET full_name = EXCLUDED.full_name
        RETURNING id INTO v_member_id;

        v_user_ids := array_append(v_user_ids, v_member_id);
      END LOOP;

      v_user_id := v_user_ids[1];

      -- 2. Create organization
      INSERT INTO organizations (
        owner_id,
        name,
        slug
      )
      VALUES (
        v_user_id,
        'Nova Technologies',
        'nova-technologies'
      )
      ON CONFLICT (owner_id, slug)
      DO UPDATE SET name = EXCLUDED.name
      RETURNING id INTO v_org_id;

      -- 3. Add organization members
      FOR i IN 1..5 LOOP
        INSERT INTO organization_members (
          organization_id,
          user_id,
          role
        )
        VALUES (
          v_org_id,
          v_user_ids[i],
          (ARRAY[
            'owner',
            'admin',
            'member',
            'member',
            'viewer'
          ])[i]::organization_member_role
        )
        ON CONFLICT (organization_id, user_id)
        DO NOTHING;
      END LOOP;

      -- 4. Clean previous demo data
      -- This organization should be dedicated to testing.

      DELETE FROM tasks
      WHERE organization_id = v_org_id;

      DELETE FROM activities
      WHERE organization_id = v_org_id;

      DELETE FROM audit_logs
      WHERE organization_id = v_org_id;

      DELETE FROM deals
      WHERE organization_id = v_org_id;

      DELETE FROM clients
      WHERE organization_id = v_org_id;

      -- 5. Generate 50 clients
      FOR i IN 1..50 LOOP

        INSERT INTO clients (
          organization_id,
          name,
          email,
          phone,
          company,
          status,
          notes,
          created_at
        )
        VALUES (
          v_org_id,
          'Client ' || i,
          'client' || i || '@orbitdemo.test',
          '+92300' || lpad(i::text, 7, '0'),
          (ARRAY[
            'Nova Technologies',
            'Tech Solutions',
            'Digital Systems',
            'Cloud Innovations',
            'Future Labs'
          ])[((i - 1) % 5) + 1],
          (ARRAY[
            'active',
            'inactive',
            'prospect',
            'customer',
            'lead',
            'vip'
          ])[((i - 1) % 6) + 1]::client_status,
          'Dummy client record for dashboard testing',
          NOW() - (i * INTERVAL '1 day')
        )
        RETURNING id INTO v_client_id;

        v_client_ids := array_append(v_client_ids, v_client_id);

      END LOOP;

      -- 6. Generate 100 deals
      FOR i IN 1..100 LOOP

        INSERT INTO deals (
          organization_id,
          client_id,
          title,
          value,
          currency,
          stage,
          expected_close_date,
          description,
          created_at
        )
        VALUES (
          v_org_id,
          v_client_ids[((i - 1) % 50) + 1],
          'Business Deal ' || i,
          i * 1500,
          'USD',
          (ARRAY[
            'lead',
            'qualified',
            'proposal',
            'negotiation',
            'won',
            'lost'
          ])[((i - 1) % 6) + 1]::deal_stage,
          NOW() + ((i % 60) - 20) * INTERVAL '1 day',
          'Dummy deal for analytics testing',
          NOW() - (i * INTERVAL '1 day')
        )
        RETURNING id INTO v_deal_id;

        v_deal_ids := array_append(v_deal_ids, v_deal_id);

      END LOOP;

      -- 7. Generate 150 tasks
      FOR i IN 1..150 LOOP

        INSERT INTO tasks (
          organization_id,
          client_id,
          assigned_to,
          deal_id,
          title,
          description,
          priority,
          status,
          due_date,
          created_at
        )
        VALUES (
          v_org_id,
          v_client_ids[((i - 1) % 50) + 1],
          v_user_ids[((i - 1) % 5) + 1],
          v_deal_ids[((i - 1) % 100) + 1],
          'Project Task ' || i,
          'Dummy task for dashboard testing',
          (ARRAY[
            'urgent',
            'high',
            'medium',
            'low'
          ])[((i - 1) % 4) + 1],
          (ARRAY[
            'todo',
            'in_progress',
            'completed',
            'cancelled'
          ])[((i - 1) % 4) + 1],
          NOW() + ((i % 30) - 15) * INTERVAL '1 day',
          NOW() - (i * INTERVAL '1 day')
        );

      END LOOP;

      -- 8. Generate 100 activities
      FOR i IN 1..100 LOOP

        INSERT INTO activities (
          organization_id,
          client_id,
          deal_id,
          user_id,
          type,
          title,
          description,
          occurred_at
        )
        VALUES (
          v_org_id,
          v_client_ids[((i - 1) % 50) + 1],
          v_deal_ids[((i - 1) % 100) + 1],
          v_user_ids[((i - 1) % 5) + 1],
          (ARRAY[
            'call',
            'email',
            'meeting',
            'note'
          ])[((i - 1) % 4) + 1]::activity_type,
          'Business Activity ' || i,
          'Dummy activity for recent activities testing',
          NOW() - (i * INTERVAL '2 hours')
        )
        RETURNING id INTO v_activity_id;

        v_activity_ids := array_append(v_activity_ids, v_activity_id);

      END LOOP;

      -- 9. Generate 100 audit logs
      FOR i IN 1..100 LOOP

        INSERT INTO audit_logs (
          organization_id,
          user_id,
          entity_type,
          action,
          entity_id,
          metadata,
          created_at
        )
        VALUES (
          v_org_id,
          v_user_ids[((i - 1) % 5) + 1],

          (ARRAY[
            'client',
            'deal',
            'task',
            'activity',
            'organization_member'
          ])[((i - 1) % 5) + 1]::audit_log_entity_type,

          (ARRAY[
            'create',
            'update',
            'delete',
            'invite',
            'join'
          ])[((i - 1) % 5) + 1]::audit_log_action,

          CASE
            WHEN i % 5 = 0 THEN v_activity_ids[((i - 1) % 100) + 1]
            WHEN i % 5 = 1 THEN v_client_ids[((i - 1) % 50) + 1]
            WHEN i % 5 = 2 THEN v_deal_ids[((i - 1) % 100) + 1]
            WHEN i % 5 = 3 THEN v_user_ids[((i - 1) % 5) + 1]
            ELSE v_deal_ids[((i - 1) % 100) + 1]
          END,

          jsonb_build_object(
            'seeded', true,
            'description', 'Dashboard testing audit record'
          ),

          NOW() - (i * INTERVAL '1 hour')
        );

      END LOOP;

    END $$;
  `)

  console.log('OrbitDrive dummy data seeded successfully')
}

async function main() {
  try {
    await seedSearchData()
  } catch (error) {
    console.error('Seed failed:', error)
    process.exitCode = 1
  } finally {
    await db.$client.end()
  }
}

main()
