import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useStore} from '../store/store';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../theme/theme';
import GradientBGIcon from './GradientBGIcon';

interface CartBadgeIconProps {
  onPress?: () => void;
}

const CartBadgeIcon: React.FC<CartBadgeIconProps> = ({onPress}) => {
  const CartList = useStore((state: any) => state.CartList);
  const cartCount = CartList.reduce((total: number, item: any) => {
    const itemCount = item.prices.reduce(
      (priceTotal: number, price: any) => priceTotal + price.quantity,
      0,
    );

    return total + itemCount;
  }, 0);

  return (
    <TouchableOpacity style={styles.Container} onPress={onPress} activeOpacity={0.85}>
      <GradientBGIcon
        name="cart"
        color={COLORS.primaryLightGreyHex}
        size={FONTSIZE.size_16}
      />
      {cartCount > 0 ? (
        <View style={styles.BadgeContainer}>
          <Text style={styles.BadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  Container: {
    width: SPACING.space_36,
    height: SPACING.space_36,
    marginRight: SPACING.space_8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  BadgeContainer: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: COLORS.primaryOrangeHex,
    alignItems: 'center',
    justifyContent: 'center',
  },
  BadgeText: {
    color: COLORS.primaryWhiteHex,
    fontSize: 9,
    fontFamily: FONTFAMILY.poppins_semibold,
  },
});

export default CartBadgeIcon;