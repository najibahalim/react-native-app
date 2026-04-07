// useGoogleAuth.ts
import { makeRedirectUri } from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { useEffect } from "react";
import { auth } from "../config/firebase";
import { useAuth } from "./use-auth";

WebBrowser.maybeCompleteAuthSession();

export function useGoogleAuth() {
  const { authData, login, logout } = useAuth();

  const [request, response, promptAsync] = Google.useAuthRequest({
  clientId:
      "177262020893-vt2ph1q5no2dfdgba5bi9tkmuqu9udn0.apps.googleusercontent.com", // REQUIRED
    // // IMPORTANT 👇
    // clientId:  "177262020893-vt2ph1q5no2dfdgba5bi9tkmuqu9udn0.apps.googleusercontent.com", // REQUIRED,
    scopes: ["openid", "profile", "email"],
    // responseType: "id_token",
    // clientId: 'YOUR_WEB_CLIENT_ID',
    androidClientId: '177262020893-8ksvcjufgtfg1o3ufg6ffeiot4qev44d.apps.googleusercontent.com',
    iosClientId: '177262020893-h08if0a3qhd4tot3160h58sc3vr0d41f.apps.googleusercontent.com',
  //  prompt:[Prompt.SelectAccount],
    redirectUri: makeRedirectUri({
      scheme: "reactnativeapp",
      // useProxy: true
    }),
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { id_token }: any = response.params!;
      const credential = GoogleAuthProvider.credential(id_token);
      console.log(makeRedirectUri({ useProxy: true }));
      signInWithCredential(auth, credential)
        .then((token) => {
          login({ ...response.params, firebaseToken: token } as any); // send to backend
          console.log("✅ Logged in");
          console.log(response);
          router.push("/(tabs)");
        })
        .catch(console.error);
    }
  }, [response]);

  return { request, promptAsync };
}
