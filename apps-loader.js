(function () {
  const SUPABASE_URL = "https://gxrxeuslzqfjtpgqprpf.supabase.co";
  const SUPABASE_KEY = "sb_publishable_dQnh7KsjTBM98jtnDynEsw_wDEIw5xs";

  window.ONEHUB_APPS_READY = (async function () {
    try {
      // Load Supabase library if it isn't already loaded
      if (!window.supabase) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      const client = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
      );

      const { data, error } = await client
        .from("apps")
        .select("*");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error("No apps found in database.");
      }

      window.ONEHUB_APPS = data.map(app => ({
        id: app.id,
        name: app.name,
        category: app.category,
        description: app.description,
        url: app.url,
        initials: app.initials,
        color: app.color,
        tags: app.tags || "",
        alternatives: app.alternatives || []
      }));

      console.log("OneHub: Apps loaded from Supabase:", data.length);

      return window.ONEHUB_APPS;

    } catch (error) {
      console.error("OneHub database connection failed:", error);

      throw error;
    }
  })();
})();
