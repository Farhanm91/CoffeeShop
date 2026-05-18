import React from 'react';
import {StatusBar, StyleSheet, Switch, Text, TouchableOpacity, View} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {useStore} from '../store/store';

const ACCENT = COLORS.primaryOrangeHex;

const SettingsScreen = ({navigation}: any) => {
  const nightMode = useStore((state: any) => state.nightMode);
  const toggleNightMode = useStore((state: any) => state.toggleNightMode);

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />
      <HeaderBar
        title="Settings"
        showBackButton
        onBackPress={() => navigation.goBack()}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Display</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Night Mode ON / OFF</Text>
          <Switch
            value={nightMode}
            onValueChange={toggleNightMode}
            thumbColor={nightMode ? ACCENT : COLORS.primaryLightGreyHex}
            trackColor={{false: COLORS.primaryGreyHex, true: '#7F6418'}}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Help</Text>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('Support')}>
          <Text style={styles.linkButtonText}>Support / Contact</Text>
        </TouchableOpacity>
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
  linkButton: {
    borderRadius: BORDERRADIUS.radius_10,
    borderWidth: 1,
    borderColor: COLORS.primaryGreyHex,
    paddingVertical: SPACING.space_12,
    paddingHorizontal: SPACING.space_12,
  },
  linkButtonText: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
});

export default SettingsScreen;
