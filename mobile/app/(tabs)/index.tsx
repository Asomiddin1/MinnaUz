import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 24,
        }}>
        <View>
          <Text className="text-[20px] font-bold text-[#101828] dark:text-[#f5f7fc]">Asosiy</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
