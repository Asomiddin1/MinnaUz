// components/FloatingTabBar.tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet, useColorScheme, LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

const ICONS: Record<string, { default: IconName; selected: IconName }> = {
  index: { default: 'home-outline', selected: 'home' },
  video: { default: 'play-box-outline', selected: 'play-box' },
  jlpt: { default: 'check-circle-outline', selected: 'check-circle' },
  more: { default: 'view-grid-outline', selected: 'view-grid' },
};

const BG_LIGHT = 'rgba(255, 255, 255, 0.94)';
const BG_DARK = 'rgba(23, 34, 53, 0.94)';
const BORDER_LIGHT = 'rgba(16, 24, 40, 0.08)';
const BORDER_DARK = 'rgba(255, 255, 255, 0.12)';

const INDICATOR_BG_LIGHT = 'rgba(16, 24, 40, 0.06)';
const INDICATOR_BG_DARK = 'rgba(255, 255, 255, 0.10)';

const ACTIVE_TORII_LIGHT = '#FF5A1F';
const ACTIVE_TORII_DARK = '#FF7A45';
const INACTIVE_LIGHT = '#000000';
const INACTIVE_DARK = '#f5f7fc';

const INSET = 4;

const INDICATOR_SPRING = { damping: 22, stiffness: 300, mass: 0.75 };
const ICON_SPRING = { damping: 18, stiffness: 280, mass: 0.7 };

type Props = {
  state: any;
  descriptors: any;
  emitter?: any;
  navigateToTab?: (routeKey: string) => void;
  navigation?: any;
};

type TabBarButtonProps = {
  onPress: () => void;
  onLongPress: () => void;
  isFocused: boolean;
  routeName: string;
  color: string;
  label: string;
};

function TabBarButton({
  onPress,
  onLongPress,
  isFocused,
  routeName,
  color,
  label,
}: TabBarButtonProps) {
  const scale = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1 : 0, ICON_SPRING);
  }, [isFocused, scale]);

  // Faol bo'lganda ikonka kattalashadi va kapsula markaziga tushadi
  const animatedIconStyle = useAnimatedStyle(() => {
    const scaleValue = interpolate(scale.value, [0, 1], [1, 1.42]);
    const top = interpolate(scale.value, [0, 1], [0, 7.5]);

    return {
      transform: [{ scale: scaleValue }],
      top,
    };
  });

  // Faol bo'lganda matn yo'qoladi
  const animatedTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scale.value, [0, 1], [1, 0]);
    return { opacity };
  });

  const iconPair = ICONS[routeName] ?? {
    default: 'circle-outline' as IconName,
    selected: 'circle' as IconName,
  };
  const iconName = isFocused ? iconPair.selected : iconPair.default;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tab}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}>
      <Animated.View style={animatedIconStyle}>
        <MaterialCommunityIcons name={iconName} size={22} color={color} />
      </Animated.View>
      <Animated.Text style={[styles.label, { color }, animatedTextStyle]} numberOfLines={1}>
        {label}
      </Animated.Text>
    </Pressable>
  );
}

export default function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  navigation,
}: Props) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  const [dimensions, setDimensions] = useState({ height: 0, width: 0 });
  const hasInitialized = useRef(false);

  const routeCount = state?.routes?.length ?? 1;
  const innerWidth = Math.max(dimensions.width - INSET * 2, 0);
  const buttonWidth = innerWidth / routeCount;

  const tabPositionX = useSharedValue(0);
  const themeProgress = useSharedValue(isDark ? 1 : 0);
  const stateIndex = state?.index;

  useEffect(() => {
    themeProgress.value = withTiming(isDark ? 1 : 0, { duration: 180 });
  }, [isDark, themeProgress]);

  useEffect(() => {
    if (stateIndex === undefined || buttonWidth <= 0) return;

    const targetX = buttonWidth * stateIndex;
    if (!hasInitialized.current) {
      tabPositionX.value = targetX;
      hasInitialized.current = true;
    } else {
      tabPositionX.value = withSpring(targetX, INDICATOR_SPRING);
    }
  }, [stateIndex, buttonWidth, tabPositionX]);

  const onTabBarLayout = (e: LayoutChangeEvent) => {
    const { height, width } = e.nativeEvent.layout;
    setDimensions({ height, width });
  };

  const animatedPillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(themeProgress.value, [0, 1], [BG_LIGHT, BG_DARK]),
    borderColor: interpolateColor(themeProgress.value, [0, 1], [BORDER_LIGHT, BORDER_DARK]),
  }));

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tabPositionX.value }],
    backgroundColor: interpolateColor(
      themeProgress.value,
      [0, 1],
      [INDICATOR_BG_LIGHT, INDICATOR_BG_DARK]
    ),
  }));

  if (!state) return null;

  const activeColor = isDark ? ACTIVE_TORII_DARK : ACTIVE_TORII_LIGHT;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;

  return (
    <View style={[styles.wrapper, { bottom: insets.bottom + 12 }]} pointerEvents="box-none">
      <Animated.View
        onLayout={onTabBarLayout}
        style={[styles.pill, { shadowOpacity: isDark ? 0.35 : 0.1 }, animatedPillStyle]}>
        {dimensions.width > 0 && dimensions.height > 0 && (
          <Animated.View
            style={[
              styles.indicator,
              animatedIndicatorStyle,
              {
                height: dimensions.height - INSET * 2,
                width: buttonWidth,
              },
            ]}
          />
        )}

        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            if (emitter && navigateToTab) {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event?.defaultPrevented) {
                navigateToTab(route.key);
              }
              return;
            }

            if (navigation) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }
          };

          const onLongPress = () => {
            if (emitter) {
              emitter.emit({
                type: 'tabLongPress',
                target: route.key,
              });
              return;
            }
            navigation?.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabBarButton
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              isFocused={isFocused}
              routeName={route.name}
              color={isFocused ? activeColor : inactiveColor}
              label={label}
            />
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 32,
    right: 32,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    borderRadius: 35,
    paddingVertical: 10,
    paddingHorizontal: INSET,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  indicator: {
    position: 'absolute',
    left: INSET,
    top: INSET,
    borderRadius: 35 - INSET,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
