import React, { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { LanguageProvider } from "../contexts/LanguageContext";
import { supabase } from "../lib/supabase";
import { getUserData } from "../services/userService";

const _layout = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainLayout />
      </LanguageProvider>
    </AuthProvider>
  );
};

function MainLayout() {
  const { setAuth, setUserData } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Subscribe to auth state
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session) {
          const user = session.user;

          setAuth(user);
          await handleUserData(user);
          router.replace("/home");
        } else {
          setAuth(null);
          router.replace("/welcome");
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Fetch user profile
  const handleUserData = async (user) => {
    try {
      const res = await getUserData(user?.id);
      if (res.success) {
        setUserData({
          ...res.data,
          email: user?.email,
        });
      }
    } catch (err) {
      console.log("Failed to load user data:", err);
    }
  };

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default _layout;
