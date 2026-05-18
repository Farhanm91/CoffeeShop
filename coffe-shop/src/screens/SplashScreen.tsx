import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StatusBar, StyleSheet, View} from 'react-native';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../theme/theme';

const ACCENT = COLORS.primaryOrangeHex;

const SplashScreen = ({navigation}: any) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const glowAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.4,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ),
    ]).start();

    const timeout = setTimeout(() => {
      navigation.replace('Tab');
    }, 1500);

    return () => clearTimeout(timeout);
  }, [fadeAnim, glowAnim, navigation, scaleAnim]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />
      <Animated.Text
        style={[
          styles.title,
          {
            opacity: fadeAnim,
            transform: [{scale: scaleAnim}],
          },
        ]}>
        CoffeeShop
      </Animated.Text>
      <Animated.View style={[styles.glow, {opacity: glowAnim}]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: ACCENT,
    fontSize: FONTSIZE.size_30 * 1.8,
    fontFamily: FONTFAMILY.poppins_extrabold,
    letterSpacing: 1.2,
    textTransform: 'none',
    zIndex: 2,
  },
  glow: {
    position: 'absolute',
    width: SPACING.space_36 * 7,
    height: SPACING.space_36 * 7,
    borderRadius: 200,
    backgroundColor: ACCENT,
    opacity: 0.18,
    transform: [{scale: 0.7}],
  },
});

export default SplashScreen;
