import React from 'react';
import {StatusBar, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';

const ACCENT = COLORS.primaryOrangeHex;

const QuickMenuScreen = ({navigation}: any) => {
  const menuItems = [
    {title: 'Checkout', route: 'Checkout'},
    {title: 'Order Succuess', route: 'Order Succuess'},
    {title: 'Order Tracking', route: 'Order Tracking'},
  ];

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />
      <HeaderBar
        title="Quick Menu"
        showBackButton
        onBackPress={() => navigation.goBack()}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <View style={styles.list}>
        {menuItems.map(item => (
          <TouchableOpacity
            key={item.title}
            style={styles.menuButton}
            onPress={() => navigation.navigate(item.route)}>
            <Text style={styles.menuText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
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
  list: {
    gap: SPACING.space_16,
    marginTop: SPACING.space_20,
  },
  menuButton: {
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderWidth: 1,
    borderColor: '#5B4714',
    borderRadius: BORDERRADIUS.radius_15,
    paddingVertical: SPACING.space_16,
    paddingHorizontal: SPACING.space_16,
  },
  menuText: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_16,
  },
});

export default QuickMenuScreen;
