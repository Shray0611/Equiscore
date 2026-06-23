import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing SUPABASE_URL or SUPABASE_KEY env variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Serve the Materialized View Leaderboard
app.get('/api/leaderboard', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('mv_top_50_index')
            .select('*')
            .order('sector_rank', { ascending: true });
            
        if (error) {
            console.error("Supabase error fetching leaderboard:", error);
            return res.status(500).json({ error: error.message });
        }
        return res.json(data);
    } catch (err) {
        console.error("Server error handling leaderboard request:", err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 EquiScore API Server running on port ${PORT}`);
});
