import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// @sito/dashboard-app
import { SplashScreen, useOptionalAuthContext } from "@sito/dashboard-app";

// lib
import { AppRoutes } from "lib";

// providers
import { useTrackFeature } from "providers";

export function SignOut() {
  const navigate = useNavigate();
  const auth = useOptionalAuthContext();
  const track = useTrackFeature();

  const logic = useCallback(async () => {
    try {
      auth?.setGuestMode(false);
      await auth?.logoutUser();
      track("auth.sign_out");
    } catch (error) {
      console.error("Error during sign out:", error);
    }

    window.setTimeout(() => {
      navigate(AppRoutes.SignIn, { replace: true });
    }, 500);
  }, [auth, navigate, track]);

  useEffect(() => {
    logic();
  }, [logic]);

  return <SplashScreen />;
}
