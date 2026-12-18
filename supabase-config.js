const SUPABASE_CONFIG = {
  url: "https://gwwjimjmcalcunshnymc.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd3d2ppbWptY2FsY3Vuc2hueW1jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxODgxNjgsImV4cCI6MjExMTc2NDE2OH0.zeqg4grNOGqdlE55uTd8bkUmh8PujkRKEtsE_flJRiM"
};

let supabaseClient = null;

if (window.supabase && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_CONFIG.url,
    SUPABASE_CONFIG.anonKey
  );
}