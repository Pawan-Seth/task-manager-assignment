import "react-native-gesture-handler";
import { useCallback, useEffect } from "react";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { createTable, getDBConnection } from "./src/db";
import AppNavigator from "./src/navigation/AppNavigator";
import { store } from "./src/store";
import { initializeFirebaseMessaging} from "./src/firebase/notification";


const App = () => {
  const loadTasks = useCallback(async () => {
    try {
      const db = await getDBConnection();
      await createTable(db);
    } catch (error) {
      console.log("DB Error:", error);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

    useEffect(() => {
    const initializeFcmOnce = async () => {
      try {
        await initializeFirebaseMessaging();
      } catch (error) {
        console.error('Failed to initialize FCM globally:', error);
      }
    };
   
      initializeFcmOnce();
  }, []);


  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <AppNavigator />
      </Provider>
    </SafeAreaProvider>
  );
};

export default App;
