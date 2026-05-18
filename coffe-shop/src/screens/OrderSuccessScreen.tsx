import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StatusBar, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';

const ACCENT = COLORS.primaryOrangeHex;

const OrderSuccessScreen = ({navigation}: any) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.back(1.3)),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />

      <HeaderBar
        title="Order Successful"
        showBackButton
        onBackPress={() => navigation.navigate('Tab')}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <Animated.View style={[styles.card, {opacity: fadeAnim, transform: [{scale: scaleAnim}]}]}>
        <Text style={styles.icon}>✓</Text>
        <Text style={styles.title}>Order Successful</Text>
        <Text style={styles.subtitle}>
          Your coffee is confirmed and now being prepared by our barista.
        </Text>
        <Text style={styles.subtitle}>
          Your Coffee is ready, Come and receive at from the Counter.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Order Tracking')}>
          <Text style={styles.primaryButtonText}>Track Order</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Tab')}>
          <Text style={styles.secondaryButtonText}>Back To Home</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.space_20,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderRadius: BORDERRADIUS.radius_20,
    borderWidth: 1,
    borderColor: '#5B4714',
    padding: SPACING.space_24,
    alignItems: 'center',
  },
  icon: {
    color: ACCENT,
    fontSize: FONTSIZE.size_30 * 1.5,
    fontFamily: FONTFAMILY.poppins_bold,
  },
  title: {
    marginTop: SPACING.space_10,
    color: COLORS.primaryWhiteHex,
    fontSize: FONTSIZE.size_24,
    fontFamily: FONTFAMILY.poppins_bold,
  },
  subtitle: {
    marginTop: SPACING.space_12,
    color: COLORS.secondaryLightGreyHex,
    textAlign: 'center',
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
  },
  primaryButton: {
    marginTop: SPACING.space_20,
    width: '100%',
    backgroundColor: ACCENT,
    borderRadius: BORDERRADIUS.radius_10,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#000000',
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_14,
  },
  secondaryButton: {
    marginTop: SPACING.space_12,
    width: '100%',
    borderWidth: 1,
    borderColor: ACCENT,
    borderRadius: BORDERRADIUS.radius_10,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_14,
  },
});

export default OrderSuccessScreen;
