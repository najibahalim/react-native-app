import { Image } from "expo-image";
import { Button, Platform, StyleSheet } from "react-native";

import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import { Link } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";
import { useEffect } from "react";

WebBrowser.maybeCompleteAuthSession(); // 🔴 REQUIRED

export default function HomeScreen() {
  console.log("Redirect URI:", AuthSession.makeRedirectUri());

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId:
      "177262020893-vt2ph1q5no2dfdgba5bi9tkmuqu9udn0.apps.googleusercontent.com", // REQUIRED
    // androidClientId: 'ANDROID_CLIENT_ID', // optional for web
    iosClientId:
      "177262020893-4edaugeds05vrcpnjgkqpcn5a57h7jma.apps.googleusercontent.com", // optional for web
    // IMPORTANT 👇
    scopes: ["openid", "profile", "email"],
    responseType: "id_token",
  });

  useEffect(() => {
    console.log("Response : ", response);
    if (response?.type === "success") {
      console.log("ID TOKEN 👉", response.params.id_token);
      // Exchange Google token for Firebase token
      const token = response.params.id_token;
      handleSignIn(token);
    }
  }, [response]);

  const handleSignIn = async (token: string) => {
    const auth = getAuth();
    const googleCredential = GoogleAuthProvider.credential(token);
    const userCredential = await signInWithCredential(auth, googleCredential);

    // ✅ THIS is the real Firebase token to send to backend
    const firebaseToken = await userCredential.user.getIdToken();
    console.log("firebaseToken ", firebaseToken);
    console.log("compre ", token === firebaseToken);
    // login({ ...data, firebaseToken } as any); // send to backend
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Welcome</ThemedText>
        <HelloWave />
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <Button
          title="Sign in with Google"
          onPress={() =>
            promptAsync({
              windowFeatures: {},
            })
          }
        />
        <ThemedText type="subtitle">Step 01: Try it</ThemedText>
        <ThemedText>
          Edit{" "}
          <ThemedText type="defaultSemiBold">1 app/(tabs)/index.tsx</ThemedText>{" "}
          to see changes. Press{" "}
          <ThemedText type="defaultSemiBold">
            {Platform.select({
              ios: "cmd + d",
              android: "cmd + m",
              web: "F12",
            })}
          </ThemedText>{" "}
          to open developer tools.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <Link href="/modal">
          <Link.Trigger>
            <ThemedText type="subtitle">Step 2: Explore</ThemedText>
          </Link.Trigger>
          <Link.Preview />
          <Link.Menu>
            <Link.MenuAction
              title="Action"
              icon="cube"
              onPress={() => alert("Action pressed")}
            />
            <Link.MenuAction
              title="Share"
              icon="square.and.arrow.up"
              onPress={() => alert("Share pressed")}
            />
            <Link.Menu title="More" icon="ellipsis">
              <Link.MenuAction
                title="Delete"
                icon="trash"
                destructive
                onPress={() => alert("Delete pressed")}
              />
            </Link.Menu>
          </Link.Menu>
        </Link>

        <ThemedText>
          {`Tap the Explore tab to learn more about what's included in this starter app.`}
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          {`When you're ready, run `}
          <ThemedText type="defaultSemiBold">
            npm run reset-project
          </ThemedText>{" "}
          to get a fresh <ThemedText type="defaultSemiBold">app</ThemedText>{" "}
          directory. This will move the current{" "}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{" "}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
});
