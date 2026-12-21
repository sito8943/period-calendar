// layouts
import { Auth, View } from "./layouts";
import { Navigate, Route, Routes as ReactRoutes } from "react-router-dom";
import { AppRoutes } from "lib";
import { useFeatureFlags } from "providers";
import { routeComponents } from "./views/routes";
import { gatedRoutes } from "./views/routes/gatedRoutes";

export const Routes = () => {
  const { isFeatureEnabled } = useFeatureFlags();
  const {
    SignIn,
    SignUp,
    SignUpConfirmation,
    UpdatePassword,
    ConfirmEmailSuccess,
    ConfirmEmailError,
    ForgotPassword,
    SignOut,
    Home,
    FeatureUnavailable,
    NotFound,
  } = routeComponents;

  return (
    <ReactRoutes>
      <Route path={AppRoutes.AuthRoot} element={<Auth />}>
        <Route index element={<Navigate to={AppRoutes.SignIn} replace />} />
        <Route path={AppRoutes.SignIn} element={<SignIn />} />
        <Route path={AppRoutes.SignUp} element={<SignUp />} />
        <Route
          path={AppRoutes.SignUpConfirmation}
          element={<SignUpConfirmation />}
        />
        <Route path={AppRoutes.UpdatePassword} element={<UpdatePassword />} />
        <Route
          path={AppRoutes.ConfirmEmailSuccess}
          element={<ConfirmEmailSuccess />}
        />
        <Route
          path={AppRoutes.ConfirmEmailError}
          element={<ConfirmEmailError />}
        />
        <Route path={AppRoutes.ForgotPassword} element={<ForgotPassword />} />
        <Route path={AppRoutes.AuthNotFound} element={<NotFound />} />
      </Route>
      <Route path={AppRoutes.SignOut} element={<SignOut />} />
      <Route path={AppRoutes.Home} element={<View />}>
        <Route index element={<Home />} />
        {gatedRoutes.map(({ path, page, flag, module }) => {
          const Page = routeComponents[page];
          return (
            <Route
              key={path}
              path={path}
              element={
                isFeatureEnabled(flag) ? (
                  <Page />
                ) : (
                  <FeatureUnavailable module={module} />
                )
              }
            />
          );
        })}
        <Route path={AppRoutes.NotFound} element={<NotFound />} />
      </Route>
    </ReactRoutes>
  );
};
