(() => {
  const supabase = window.supabase;

  if (!supabase) {
    console.error("HabitFlow: Supabase client not found.");
    return;
  }

  window.HabitFlowData = {
    client: supabase,

    async getUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error) throw error;

      return data.user;
    }
  };

  console.log("HabitFlow Data Service initialized!");
})();
