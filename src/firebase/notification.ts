import messaging, { FirebaseMessagingTypes } from "@react-native-firebase/messaging";
import notifee, { AndroidVisibility, EventType, AndroidImportance } from "@notifee/react-native";
import { Linking } from "react-native";
import { navigate } from "../navigation/navigationRef";
import AsyncStorage from "@react-native-async-storage/async-storage";

let isDeviceRegistered = false;
const FCM_TOKEN_KEY = "FCM_TOKEN";

export const getCurrentFcmToken = async () => {
  try {
    const token = await messaging().getToken();
    if (token) {
      await AsyncStorage.setItem(FCM_TOKEN_KEY, token);
      console.log("🔥 New FCM Token:", token);
      return token;
    }

    // fallback to stored token
    const storedToken = await AsyncStorage.getItem(FCM_TOKEN_KEY);
    console.log("📦 Using stored FCM Token:", storedToken);
    return storedToken;
  } catch (error) {
    console.error("Failed to get FCM token:", error);
    return null;
  }
};

export const initializeFirebaseMessaging = async () => {
  try {
    // 1. Request Notifee + Firebase permissions
    const notifeeSettings = await notifee.requestPermission();
    const authStatus = await messaging().requestPermission();

    const hasPermission =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (!hasPermission || notifeeSettings.authorizationStatus < 1) {
      console.error(" Notification permissions denied");
      return;
    }
    // 2. Register device once
    if (!isDeviceRegistered) {
      await messaging().registerDeviceForRemoteMessages();
      isDeviceRegistered = true;
      console.log("Device registered for remote messages");

       const token = await getCurrentFcmToken();
        console.log("Current Device FCM Token:", token);
    }
    await createChannels();

    messaging().onMessage(async (remoteMessage) => {
      console.log("Foreground message:", remoteMessage);
      await displayNotification(remoteMessage);
    });

    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log("Background message:", remoteMessage);
    });

    notifee.onForegroundEvent(handleForegroundEvent);
    notifee.onBackgroundEvent(handleBackgroundEvent);

    messaging().onNotificationOpenedApp(handleNotificationOpenedApp);

    const initialNotification = await messaging().getInitialNotification();
    if (initialNotification) {
      handleNotificationOpenedApp(initialNotification);
    }

    console.log("Firebase Messaging initialized successfully");
  } catch (error) {
    console.error("Error initializing Firebase Messaging:", error);
  }
};

const createChannels = async () => {
  try {
    await notifee.createChannel({
      id: "general",
      name: "General Notifications",
      description: "General app notifications",
      importance: AndroidImportance.DEFAULT,
      sound: "default",
      vibration: true,
      lights: true,
    });
  } catch (error) {
    console.error("Error creating channels:", error);
  }
};

const displayNotification = async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
  const notificationId = new Date().getTime().toString();

  await notifee.displayNotification({
    id: notificationId,
    title: remoteMessage.notification?.title || "App Notification",
    body: remoteMessage.notification?.body || "Notification content",
    data: remoteMessage.data,
    android: {
      channelId: "general",
      color: "#4caf50",
      sound: "default",
      vibrationPattern: [300, 500],
      visibility: AndroidVisibility.PUBLIC,
    },
    ios: {
      sound: "default",
    },
  });

  console.log(`Notification displayed with ID: ${notificationId}`);
};

const handleForegroundEvent = ({ type, detail }: any) => {
  if (type === EventType.PRESS) {
    handleDeepLinking(detail.notification?.data);
  }
};

const handleBackgroundEvent = async ({ type, detail }: any) => {
  if (type === EventType.PRESS) {
    handleDeepLinking(detail.notification?.data);
  }
};


const handleNotificationOpenedApp = async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
  console.log("Notification opened:", remoteMessage);
  handleDeepLinking(remoteMessage.data);
};

const handleDeepLinking = (data: any) => {
  console.log(" Deep Link Data:", data);

  const screenName = (data?.screenName as string) || "Tasks"; 
  const action = data?.action;

  if (action) {
    Linking.openURL(action).catch((err) => console.error("Failed to open URL:", err));
    return;
  }

  try {
    navigate(screenName as any, data);
  } catch (err) {
    console.error("Failed to navigate:", err);
  }
};
