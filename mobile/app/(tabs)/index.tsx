import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Play, Check, Layers, Trophy, Lock } from 'lucide-react-native';

import { useAuth } from '../../lib/auth';

// Download these into assets/images/home/ (see instructions in chat) and
// swap these requires for the real files.
const avatar = require('../../assets/images/home/avatar.png');
const foxMascot = require('../../assets/images/home/fox-mascot.png');

export default function HomeScreen() {
  const { user } = useAuth();
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'User';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#0d1421]">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 24,
          gap: 16,
        }}>
        {/* Salomlashuv — header */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Profil"
              hitSlop={4}
              onPress={() => router.push('/profile')}
              className="active:opacity-80">
              <Image source={avatar} className="h-[42px] w-[42px] rounded-full" />
            </Pressable>
            <View>
              <Text className="text-[11px] font-medium text-[#a2aec4]">こんにちは</Text>
              <Text className="text-[17px] font-bold text-[#f5f7fc]">{firstName}</Text>
            </View>
          </View>

          <View className="flex-row items-center gap-1.5 rounded-full border border-[#233048] bg-[#151e2e] px-3 py-2">
            <LinearGradient
              colors={['#fff0a3', '#e6a53a']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ height: 18, width: 18, borderRadius: 9 }}
            />
            <Text className="text-[15px] font-bold text-[#f5f7fc]">1000</Text>
          </View>
        </View>

        {/* Bugungi missiya — mission card */}
        <View className="relative">
          <LinearGradient
            colors={['#352877', '#231e53']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 26,
              borderWidth: 1,
              borderColor: '#493780',
              paddingHorizontal: 16,
              paddingTop: 16,
              paddingBottom: 15,
              overflow: 'hidden',
            }}>
            <Text className="text-[12px] font-medium text-[#d5c9ff]">Bugungi missiya</Text>
            <Text className="mt-1 text-[23px] font-extrabold text-[#f5f7fc]">1-dars</Text>
            <Text className="mt-1 text-[12px] font-medium text-[#e0d9ff]">
              Salomlashish va tanishuv
            </Text>

            <View className="mt-5 flex-row items-center justify-between">
              <MissionStep color="#26c983" icon={<Check color="#fff" size={18} />} label="Video" />
              <View className="h-[2px] flex-1 bg-[#655395]" />
              <MissionStep
                color="#ff5b28"
                icon={<Layers color="#fff" size={18} />}
                label="So‘zlar"
              />
              <View className="h-[2px] flex-1 bg-[#655395]" />
              <MissionStep color="#534389" icon={<Trophy color="#fff" size={18} />} label="Test" />
              <View className="ml-2 flex-row items-center gap-1 rounded-full bg-[#54385d] px-2.5 py-1.5">
                <LinearGradient
                  colors={['#fff0a3', '#e6a53a']}
                  style={{ height: 14, width: 14, borderRadius: 7 }}
                />
                <Text className="text-[11px] font-semibold text-[#ffd676]">+25</Text>
              </View>
            </View>

            <Pressable className="mt-4 overflow-hidden rounded-full">
              <View
                className="items-center rounded-full bg-[#ff5b28] py-[9px]"
                style={{
                  shadowColor: '#40140a',
                  shadowOffset: { width: 0, height: -3 },
                  shadowOpacity: 0.22,
                  shadowRadius: 1,
                }}>
                <Text className="text-[14px] font-bold text-white">Davom ettirish</Text>
              </View>
            </Pressable>
          </LinearGradient>

          <Image
            source={foxMascot}
            className="absolute -top-2 right-5 h-[118px] w-[89px]"
            resizeMode="contain"
          />
        </View>

        {/* Dars yo'li — lesson map */}
        <LinearGradient
          colors={['#1c2541', '#121a2c']}
          style={{
            borderRadius: 23,
            borderWidth: 1,
            borderColor: '#445176',
            padding: 16,
            minHeight: 278,
          }}>
          <View className="flex-row items-center justify-between">
            <Text className="text-[20px] font-extrabold text-[#f7f8ff]">Dars xaritasi</Text>
          </View>
          <View className="mt-1 self-start rounded-full bg-[#1a1f3a] px-3 py-1">
            <Text className="text-[10px] font-semibold text-[#cac9fc]">N5 · 1-bosqich · Tokio</Text>
          </View>

          {/* Simplified path: active lesson + 3 locked stops.
              The decorative map background (mountains, topo lines,
              torii gate, Tokyo tower illustrations) isn't reproduced
              here — see note below the code. */}
          <View className="mt-8 flex-1 items-center">
            <View className="items-center">
              <View className="h-[70px] w-[70px] items-center justify-center rounded-full border border-[#ff8a57a0] bg-[#ff5b2833]">
                <LinearGradient
                  colors={['#ffa05f', '#ff5029']}
                  style={{
                    height: 52,
                    width: 52,
                    borderRadius: 23,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: '#ffb07c',
                  }}>
                  <Play color="#fff" size={24} fill="#fff" />
                </LinearGradient>
              </View>
              <View className="mt-2 flex-row items-center gap-1 rounded-full border border-[#a8635c] bg-[#3e2b3b] px-2.5 py-1">
                <View className="h-[5px] w-[5px] rounded-full bg-[#ff9c70]" />
                <Text className="text-[9px] font-bold text-[#ffd5bd]">Faol dars</Text>
              </View>
            </View>

            <View className="mt-6 flex-row gap-10">
              {['02', '03', '04'].map((n) => (
                <View key={n} className="items-center">
                  <LinearGradient
                    colors={['#334666', '#202d48']}
                    style={{
                      height: 32,
                      width: 32,
                      borderRadius: 16,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: '#617590',
                    }}>
                    <Lock color="#bac7e4" size={14} />
                  </LinearGradient>
                  <Text className="mt-1 text-[10px] font-bold text-[#bac7e4]">{n}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="absolute bottom-4 right-4 rounded-full border border-[#445c81] bg-[#182740] px-3 py-1">
            <Text className="text-[9px] font-bold text-[#bdcced]">TOKIO</Text>
          </View>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

function MissionStep({
  color,
  icon,
  label,
}: {
  color: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <View className="items-center">
      <View className="h-[45px] w-[45px] items-center justify-center rounded-full bg-[#302356]">
        <View
          className="h-[33px] w-[33px] items-center justify-center rounded-full border border-[#233048]"
          style={{ backgroundColor: color }}>
          {icon}
        </View>
      </View>
      <Text className="mt-1 w-[66px] text-center text-[10px] font-semibold text-[#e4dbff]">
        {label}
      </Text>
    </View>
  );
}
