require('dotenv').config();
const createClient = require('@supabase/supabase-js').createClient;

const supabase = createClient(process.env.DATABASE_URL,process.env.DATABASE_KEY);

module.exports = supabase;