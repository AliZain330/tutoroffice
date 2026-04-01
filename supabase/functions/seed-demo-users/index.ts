import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const demoUsers = [
    { email: "admin@tutorpro.com", password: "demo", name: "Demo Admin", role: "admin" },
    { email: "james@tutorpro.com", password: "demo", name: "James Wilson", role: "tutor" },
    { email: "alex@student.com", password: "demo", name: "Alex Johnson", role: "student" },
    { email: "david@parent.com", password: "demo", name: "David Smith", role: "parent" },
  ];

  const results = [];

  for (const user of demoUsers) {
    // Check if user already exists
    const { data: existing } = await supabaseAdmin.auth.admin.listUsers();
    const found = existing?.users?.find((u) => u.email === user.email);
    
    if (found) {
      results.push({ email: user.email, status: "already exists" });
      continue;
    }

    // Create user
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      user_metadata: { full_name: user.name },
    });

    if (error) {
      results.push({ email: user.email, status: "error", error: error.message });
      continue;
    }

    // Update role (trigger creates default 'student' role, so update if different)
    if (data.user && user.role !== "student") {
      await supabaseAdmin
        .from("user_roles")
        .update({ role: user.role })
        .eq("user_id", data.user.id);
    }

    // Mark onboarding as completed for demo users
    if (data.user) {
      await supabaseAdmin
        .from("profiles")
        .update({ name: user.name, onboarding_completed: true })
        .eq("id", data.user.id);
    }

    results.push({ email: user.email, status: "created" });
  }

  return new Response(JSON.stringify({ results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
