import { sql } from 'drizzle-orm'
import { db } from '../config/database.config'

export async function seedSearchData() {
  await db.execute(sql`
    DO $$
    DECLARE
      v_user_id UUID;
      v_org_id UUID;
      v_client_id UUID;
      v_deal_id UUID;
      v_client_ids UUID[] := ARRAY[]::UUID[];
      v_deal_ids UUID[] := ARRAY[]::UUID[];
      i INT;
    BEGIN
      INSERT INTO users (
        full_name, email, password_hash, is_email_verified
      )
      VALUES (
        'Orbit Test User',
        'orbit.test@example.com',
        'DUMMY_HASH_NOT_FOR_LOGIN',
        true
      )
      ON CONFLICT (email)
      DO UPDATE SET full_name = EXCLUDED.full_name
      RETURNING id INTO v_user_id;

      INSERT INTO organizations (owner_id, name, slug)
      VALUES (v_user_id, 'Nova Technologies', 'nova-technologies')
      ON CONFLICT (owner_id, slug)
      DO UPDATE SET name = EXCLUDED.name
      RETURNING id INTO v_org_id;

      INSERT INTO organization_members (
        organization_id, user_id, role
      )
      VALUES (v_org_id, v_user_id, 'owner')
      ON CONFLICT (organization_id, user_id) DO NOTHING;

      FOR i IN 1..5 LOOP
        INSERT INTO clients (
          organization_id, name, email, phone, company, status, notes
        )
        VALUES (
          v_org_id,
          (ARRAY['Nova Ali', 'Nova Ahmed', 'Nova Tech', 'Nova Solutions', 'Nova Enterprises'])[i],
          'nova.client' || i || '@example.com',
          '+92300123456' || i,
          'Nova Technologies',
          'active',
          'Global search testing data'
        )
        ON CONFLICT (email, organization_id)
        DO UPDATE SET name = EXCLUDED.name
        RETURNING id INTO v_client_id;

        v_client_ids := array_append(v_client_ids, v_client_id);
      END LOOP;

      FOR i IN 1..5 LOOP
        INSERT INTO deals (
          organization_id, client_id, title, value, currency, stage, description
        )
        VALUES (
          v_org_id,
          v_client_ids[i],
          (ARRAY['Nova Website Development', 'Nova CRM Integration', 'Nova Mobile App', 'Nova SaaS Platform', 'Nova Backend API'])[i],
          i * 5000,
          'USD',
          'qualified',
          'Global search testing data'
        )
        RETURNING id INTO v_deal_id;

        v_deal_ids := array_append(v_deal_ids, v_deal_id);
      END LOOP;

      FOR i IN 1..5 LOOP
        INSERT INTO tasks (
          organization_id, client_id, assigned_to, deal_id,
          title, description, priority, status
        )
        VALUES (
          v_org_id,
          v_client_ids[i],
          v_user_id,
          v_deal_ids[i],
          (ARRAY['Nova Website UI Development', 'Nova CRM API Integration', 'Nova Mobile App Testing', 'Nova SaaS Database Setup', 'Nova Backend Optimization'])[i],
          'Global search testing data',
          'high',
          'todo'
        );
      END LOOP;
    END $$;
  `)

  console.log('Search dummy data seeded successfully')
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
