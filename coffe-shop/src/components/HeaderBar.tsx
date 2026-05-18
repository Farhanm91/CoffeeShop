import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../theme/theme';
import GradientBGIcon from './GradientBGIcon';
import ProfilePic from './ProfilePic';
import CartBadgeIcon from './CartBadgeIcon';

interface HeaderBarProps {
  title?: string;
  showBackButton?: boolean;
  showMenuButton?: boolean;
  onMenuPress?: () => void;
  onBackPress?: () => void;
  onCartPress?: () => void;
  onProfilePress?: () => void;
}

const HeaderBar: React.FC<HeaderBarProps> = ({
  title,
  showBackButton,
  showMenuButton,
  onMenuPress,
  onBackPress,
  onCartPress,
  onProfilePress,
}) => {
  return (
    <View style={styles.HeaderContainer}>
      <View style={styles.LeftActions}>
        {showBackButton ? (
          <TouchableOpacity onPress={onBackPress}>
            <GradientBGIcon
              name="left"
              color={COLORS.primaryLightGreyHex}
              size={FONTSIZE.size_16}
            />
          </TouchableOpacity>
        ) : showMenuButton ? (
          <TouchableOpacity onPress={onMenuPress}>
            <GradientBGIcon
              name="menu"
              color={COLORS.primaryLightGreyHex}
              size={FONTSIZE.size_16}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.ActionSpacer} />
        )}
      </View>

      <Text numberOfLines={1} style={styles.HeaderText}>
        {title || ' '}
      </Text>

      <View style={styles.RightActions}>
        <CartBadgeIcon onPress={onCartPress} />
        <TouchableOpacity onPress={onProfilePress}>
          <ProfilePic />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  HeaderContainer: {
    paddingHorizontal: SPACING.space_20,
    paddingTop: SPACING.space_20,
    paddingBottom: SPACING.space_16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.space_10,
  },
  LeftActions: {
    width: SPACING.space_36,
    alignItems: 'flex-start',
  },
  RightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  ActionSpacer: {
    width: SPACING.space_36,
  },
  HeaderText: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_20,
    color: COLORS.primaryWhiteHex,
  },
});

export default HeaderBar;
