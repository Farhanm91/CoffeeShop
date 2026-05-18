import React from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';

const ACCENT = COLORS.primaryOrangeHex;

const SupportScreen = ({navigation}: any) => {
  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />
      <HeaderBar
        title="Support"
        showBackButton
        onBackPress={() => navigation.goBack()}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Contact Us</Text>
        <Text style={styles.itemLabel}>Support Email</Text>
        <Text style={styles.itemValue}>support@coffeeshop.app</Text>

        <Text style={styles.itemLabel}>Phone</Text>
        <Text style={styles.itemValue}>+1 (800) 234-7289</Text>

        <Text style={styles.itemLabel}>Live Support Hours</Text>
        <Text style={styles.itemValue}>Mon - Sat, 09:00 AM to 08:00 PM</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Need help with orders?</Text>
        <Text style={styles.itemValue}>
          Open the top-left menu and use Checkout, Order Succuess, or Order Tracking to manage your order flow.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
    paddingHorizontal: SPACING.space_20,
  },
  header: {
    paddingVertical: SPACING.space_20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_20,
  },
  headerSpacer: {
    width: SPACING.space_36,
  },
  card: {
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderRadius: BORDERRADIUS.radius_20,
    borderWidth: 1,
    borderColor: '#5B4714',
    padding: SPACING.space_20,
    marginBottom: SPACING.space_20,
  },
  cardTitle: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_16,
    marginBottom: SPACING.space_12,
  },
  itemLabel: {
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
    marginTop: SPACING.space_8,
  },
  itemValue: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
});

export default SupportScreen;
