import React, {useEffect, useState, useSyncExternalStore} from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, Text, View, useWindowDimensions} from 'react-native';
import type {AppTheme} from './theme';

const nativeDriver = Platform.OS !== 'web';
const easeOut = Easing.out(Easing.cubic);
let reducedMotion = true;
const motionListeners = new Set<() => void>();
let stopWatching: (() => void) | undefined;

function subscribeMotion(notify: () => void) {
  motionListeners.add(notify);
  if (motionListeners.size === 1) {
    let current = true;
    let receivedEvent = false;
    function update(value: boolean) {
      if (!current || value === reducedMotion) return;
      reducedMotion = value;
      motionListeners.forEach(listener => listener());
    }
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      receivedEvent = true;
      update(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (!receivedEvent) update(value);
    }).catch(() => {});
    stopWatching = () => { current = false; listener?.remove(); };
  }
  return () => {
    motionListeners.delete(notify);
    if (!motionListeners.size) {
      stopWatching?.();
      stopWatching = undefined;
      reducedMotion = true;
    }
  };
}

const readMotion = () => reducedMotion;
const serverMotion = () => true;

export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, readMotion, serverMotion);
}

export function Arrival({children}: {children: React.ReactNode}) {
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduce) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const entrance = Animated.timing(progress, {
      toValue: 1, duration: 220, easing: easeOut, useNativeDriver: nativeDriver, isInteraction: false,
    });
    entrance.start();
    return () => entrance.stop();
  }, [progress, reduce]);
  return <Animated.View style={{gap: 12, opacity: progress.interpolate({inputRange: [0, 1], outputRange: [0.72, 1]}),
    transform: [{translateY: progress.interpolate({inputRange: [0, 1], outputRange: [7, 0]})}]}}>{children}</Animated.View>;
}

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'choice' | 'danger';
type IconName = React.ComponentProps<typeof Ionicons>['name'];
type ButtonProps = {
  title: string; onPress: () => void; theme: AppTheme; variant?: ButtonVariant; icon?: IconName;
  primary?: boolean; disabled?: boolean; selected?: boolean; align?: 'center' | 'left';
};

export function DeckButton({title, onPress, theme, primary, variant, icon, selected, disabled = false, align = 'center'}: ButtonProps) {
  const kind = variant ?? (primary ? 'primary' : 'secondary');
  const c = theme.colors;
  const reduce = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (reduce || disabled) scale.setValue(1);
    return () => scale.stopAnimation();
  }, [scale, reduce, disabled]);

  function press(down: boolean) {
    if (reduce || disabled) return;
    Animated.timing(scale, {toValue: down ? 0.977 : 1, duration: down ? 85 : 145,
      easing: easeOut, useNativeDriver: nativeDriver}).start();
  }

  const muted = disabled && !selected;
  const filled = kind === 'primary';
  const quiet = kind === 'quiet';
  const danger = kind === 'danger';
  const ink = muted ? c.disabledText : filled ? c.textOnPrimary : danger ? c.error
    : selected || quiet ? c.primary : c.textPrimary;
  const marker: IconName | undefined = kind === 'choice' ? (selected ? 'checkmark-circle' : 'ellipse-outline')
    : selected && !filled && !title.trimStart().startsWith('✓') ? 'checkmark-circle' : undefined;

  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{disabled, selected}}
    disabled={disabled} onPress={onPress} onPressIn={() => press(true)} onPressOut={() => press(false)}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={{maxWidth: '100%', minWidth: 0}}>
    {({pressed}) => {
      const background = muted ? (quiet ? 'transparent' : c.disabledSurface) : filled ? (pressed ? c.primaryPressed : c.primary)
        : danger ? c.errorSurface : selected ? c.primarySurface : pressed ? c.surfaceMuted : quiet ? 'transparent' : c.surface;
      const border = focused && !disabled ? (filled ? c.textPrimary : c.primary) : muted ? (quiet ? 'transparent' : c.border)
        : filled || quiet ? 'transparent' : selected ? c.primary : danger ? c.error : c.controlBorder;
      return <Animated.View style={{minHeight: theme.layout.minTouchTarget, paddingHorizontal: quiet ? 10 : 15, paddingVertical: 10,
        flexDirection: 'row', alignItems: 'center', justifyContent: align === 'left' ? 'flex-start' : 'center',
        gap: 8, borderRadius: theme.radius.md, borderWidth: focused || selected ? 2 : 1,
        paddingTop: focused || selected ? 9 : 10, paddingBottom: focused || selected ? 9 : 10,
        borderColor: border, backgroundColor: background, transform: [{scale}]}}>
        {(icon || marker) && <Ionicons accessible={false} importantForAccessibility="no" name={icon ?? marker!}
          size={20} color={marker === 'ellipse-outline' && !icon && !muted ? c.controlBorder : ink}/>}
        <Text style={{...theme.typography.buttonLabel, flexShrink: 1, textAlign: align, color: ink,
          fontWeight: filled || selected ? '700' : '600'}}>{title}</Text>
        {icon && marker && <Ionicons accessible={false} importantForAccessibility="no" name={marker} size={18} color={ink}/>}
      </Animated.View>;
    }}
  </Pressable>;
}

export function Wave({color, size = 24}: {color: string; size?: number}) {
  return <View accessible={false} importantForAccessibility="no-hide-descendants" style={{height: size, width: size,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2}}>
    {[0.38, 0.77, 1, 0.57].map((h, i) => <View key={i} style={{height: size * h, width: size * 0.13, backgroundColor: color, borderRadius: 4}}/>)}
  </View>;
}

export function Brand({theme}: {theme: AppTheme}) {
  return <View style={{flexDirection: 'row', gap: 9, alignItems: 'center', flexShrink: 1}}>
    <View style={{width: 35, height: 35, alignItems: 'center', justifyContent: 'center',
      backgroundColor: theme.colors.primary, borderTopLeftRadius: 11, borderTopRightRadius: 11,
      borderBottomLeftRadius: 3, borderBottomRightRadius: 11}}><Wave color={theme.colors.textOnPrimary} size={20}/></View>
    <Text style={{fontSize: 21, fontWeight: '800', letterSpacing: -0.9, color: theme.colors.textPrimary, flexShrink: 1}}>
      LingoCraft <Text style={{color: theme.colors.primary}}>AI</Text>
    </Text>
  </View>;
}

export function StudioHero({theme, compact = false}: {theme: AppTheme; compact?: boolean}) {
  const {width, fontScale} = useWindowDimensions();
  const horizontal = compact && width >= 340 && fontScale < 1.45;
  const artSize = horizontal ? 156 : compact ? 134 : 280;
  return <View style={{backgroundColor: theme.accents.grape.surface, borderRadius: 24, padding: compact ? 20 : 28, minHeight: compact ? 148 : 410,
    overflow: 'hidden', flexDirection: horizontal ? 'row' : 'column', alignItems: horizontal ? 'center' : 'stretch', justifyContent: horizontal ? 'flex-start' : 'center', gap: 16}}>
    <View accessible={false} pointerEvents="none" style={{position: 'absolute', right: horizontal ? -54 : -93,
      bottom: horizontal ? -87 : -118, width: artSize * 1.65, height: artSize * 1.65, borderRadius: 400, backgroundColor: theme.colors.heroSurface}}/>
    <View style={{width: horizontal ? '57%' : '100%', gap: 8}}>
      <Text accessibilityRole="header" style={{fontSize: horizontal ? 29 : compact ? 30 : 43, lineHeight: horizontal ? 35 : compact ? 37 : 50,
        fontWeight: '800', letterSpacing: -1.2, color: theme.colors.textPrimary}}>Phòng học{horizontal || !compact ? '\n' : ' '}tiếng Anh</Text>
      <Text style={{color: theme.colors.textPrimary, fontSize: compact ? 14 : 16, lineHeight: compact ? 20 : 23, fontWeight: '500'}}>Đời sống · Công sở · TOEIC</Text>
    </View>
    <Image accessible={false} resizeMode="contain" source={require('./assets/studio.webp')} style={horizontal
      ? {position: 'absolute', right: 0, width: '47%', height: artSize}
      : {height: artSize, width: '100%', alignSelf: 'center'}}/>
  </View>;
}

export function Meter({value, theme}: {value: number; theme: AppTheme}) {
  const fraction = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(fraction));
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (reduce) {
      progress.setValue(fraction);
      return;
    }
    const fill = Animated.timing(progress, {toValue: fraction, duration: 250, easing: easeOut, useNativeDriver: nativeDriver, isInteraction: false});
    fill.start();
    return () => fill.stop();
  }, [fraction, progress, reduce]);
  return <View accessibilityRole="progressbar" accessibilityValue={{min: 0, max: 100, now: Math.round(fraction * 100)}}
    onLayout={event => setWidth(event.nativeEvent.layout.width)}
    style={{height: 8, borderRadius: 4, backgroundColor: theme.colors.border, overflow: 'hidden'}}>
    {width > 0 && <Animated.View style={{width: '100%', height: '100%', borderRadius: 4, backgroundColor: theme.colors.primary,
      transform: [{translateX: progress.interpolate({inputRange: [0, 1], outputRange: [-width, 0]})}]}}/>}
  </View>;
}
