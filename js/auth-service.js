/* HabitFlow - Supabase Authentication Service */

const AuthService = {
  get configured() {
    return !!window.supabase?.auth;
  },

  getClient() {
    if (!window.supabase?.auth) {
      throw new Error("Supabase is not initialized. Refresh the page.");
    }
    return window.supabase;
  },

  async signIn({ email, password }) {
    try {
      const { data, error } =
        await this.getClient().auth.signInWithPassword({
          email,
          password
        });

      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signUp({ name, email, password }) {
    try {
      const { data, error } =
        await this.getClient().auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: window.location.origin +
              window.location.pathname
          }
        });

      return {
        data: data ? {
          user: data.user,
          session: data.session,
          needsEmailConfirmation: !!data.user && !data.session
        } : null,
        error
      };
    } catch (error) {
      return { data: null, error };
    }
  },

  async resetPassword({ email }) {
    try {
      const { data, error } =
        await this.getClient().auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin +
            window.location.pathname
        });

      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signOut() {
    try {
      const { data, error } =
        await this.getClient().auth.signOut();

      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async getSession() {
    try {
      const { data, error } =
        await this.getClient().auth.getSession();

      return {
        data: data?.session || null,
        error
      };
    } catch (error) {
      return { data: null, error };
    }
  }
};
