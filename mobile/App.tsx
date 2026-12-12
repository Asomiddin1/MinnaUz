import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import './global.css';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center">
          <Text className="text-2xl font-bold italic text-gray-900 text-green-500">MinnaUz</Text>
          <Text className="mt-2 text-base text-gray-500 ">Welcome to MinnaUz!</Text>
        </View>
      </SafeAreaView>

      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
