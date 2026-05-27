/**
 * fix-preview-urls.ts
 *
 * Migrates xlsx documents in Supabase from any old preview_url format
 * to the Microsoft Office Online viewer:
 *   https://view.officeapps.live.com/op/embed.aspx?src=https://drive.google.com/uc?export=download%26id=FILE_ID
 *
 * Run with:
 *   npm run fix-urls
 */

import * as path from "path";
import * as dotenv from "dotenv";

// Load .env.local from project root (two levels up from scripts/)
dotenv.config({ path: path.resolve(__dirname, "..", ".env.local") });

import { createClient } from "@supabase/supabase-js";

// ─── Env validation ──────────────────────────────────────────────────────────

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "❌  Missing env vars. Make sure .env.local has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ─── Drive ID extractor (inlined to avoid @/ path-alias issues in ts-node) ──

function extractDriveId(url: string): string | null {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/,
    /[?&]id=([a-zA-Z0-9_-]+)/,   // covers %26id= and &id= and ?id=
    /\/d\/([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function buildOfficeOnlineUrl(id: string): string {
  return `https://view.officeapps.live.com/op/embed.aspx?src=https://drive.google.com/uc?export=download%26id=${id}`;
}

// ─── Main ────────────────────────────────────────────────────────────────────

interface DocumentRow {
  id: string;
  name: string;
  preview_url: string;
}

async function main() {
  console.log("🔍  Fetching xlsx documents from Supabase…\n");

  const { data, error } = await supabase
    .from("documents")
    .select("id, name, preview_url")
    .eq("type", "xlsx");

  if (error) {
    console.error("❌  Error fetching documents:", error.message);
    process.exit(1);
  }

  const docs = (data ?? []) as DocumentRow[];

  if (docs.length === 0) {
    console.log("ℹ️   No xlsx documents found. Nothing to update.");
    return;
  }

  console.log(`📄  Found ${docs.length} xlsx document(s). Processing…\n`);

  let updated = 0;
  let skipped = 0;
  let failed = 0;

  for (const doc of docs) {
    const newUrl = (() => {
      // Already using Office Online — extract ID from the existing URL and rebuild
      // (ensures idempotency even if already migrated)
      const id = extractDriveId(doc.preview_url);
      if (!id) return null;
      return buildOfficeOnlineUrl(id);
    })();

    if (!newUrl) {
      console.warn(`  ⚠️  [SKIP] Could not extract Drive ID from: "${doc.name}"`);
      console.warn(`         preview_url: ${doc.preview_url}`);
      skipped++;
      continue;
    }

    // Skip if already correct
    if (doc.preview_url === newUrl) {
      console.log(`  ✓  [SKIP] Already up-to-date: "${doc.name}"`);
      skipped++;
      continue;
    }

    const { error: updateError } = await supabase
      .from("documents")
      .update({ preview_url: newUrl })
      .eq("id", doc.id);

    if (updateError) {
      console.error(`  ✗  [FAIL] "${doc.name}": ${updateError.message}`);
      failed++;
    } else {
      console.log(`  ✓  [OK]   "${doc.name}"`);
      console.log(`           old: ${doc.preview_url}`);
      console.log(`           new: ${newUrl}`);
      updated++;
    }
  }

  // ─── Summary ──────────────────────────────────────────────────────────────
  console.log("\n─────────────────────────────────────────────");
  console.log(`✅  Updated : ${updated}`);
  console.log(`⏭️   Skipped : ${skipped}`);
  if (failed > 0) console.log(`❌  Failed  : ${failed}`);
  console.log("─────────────────────────────────────────────");
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
