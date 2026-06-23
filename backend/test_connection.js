import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function test() {
  console.log("Connecting to Supabase...");
  const { data, error } = await supabase
    .from('mv_top_50_index')
    .select('*')
    .limit(5);

  if (error) {
    console.error("Error fetching mv_top_50_index:", error);
  } else {
    console.log("Success! Fetched rows:", data);
  }
}

test();
