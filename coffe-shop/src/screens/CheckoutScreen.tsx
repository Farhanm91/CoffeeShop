import React, {useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {useStore} from '../store/store';
import {createOrderFromCart} from '../services/orderService';

const ACCENT = COLORS.primaryOrangeHex;

const CheckoutScreen = ({navigation}: any) => {
  const CartList = useStore((state: any) => state.CartList);
  const CartPrice = useStore((state: any) => state.CartPrice);
  const userEmail = useStore((state: any) => state.userEmail);
  const addToOrderHistoryListFromCart = useStore(
    (state: any) => state.addToOrderHistoryListFromCart,
  );
  const calculateCartPrice = useStore((state: any) => state.calculateCartPrice);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const placeOrder = async () => {
    if (CartList.length === 0) {
      Alert.alert('Your cart is empty', 'Add items to place an order.');
      return;
    }

    if (isPlacingOrder) {
      return;
    }

    setIsPlacingOrder(true);
    try {
      const order = await createOrderFromCart({
        cartList: CartList,
        cartPrice: CartPrice,
        customerEmail: userEmail,
        paymentMethod: 'Cash',
        paymentStatus: 'Pending',
        notes: 'Pickup at main counter.',
      });

      addToOrderHistoryListFromCart();
      calculateCartPrice();
      navigation.navigate('Order Tracking', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: order.total.toFixed(2),
        itemCount: order.itemCount,
      });
    } catch (error: any) {
      Alert.alert(
        'Order failed',
        error?.message || 'Unable to place the order. Please try again.',
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />
      <HeaderBar
        title="Checkout"
        showBackButton
        onBackPress={() => navigation.goBack()}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {CartList.length === 0 ? (
            <Text style={styles.emptyText}>Your cart is currently empty.</Text>
          ) : (
            CartList.map((item: any) => (
              <View key={item.id} style={styles.row}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>${item.ItemPrice}</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Order PickUp</Text>
          <Text style={styles.detail}>
            PickUp Address : Main Counter, CoffeeShop, 241 Bean Street, NewYork City
          </Text>
          <Text style={styles.detail}>Payment : Cash On Delivery Or Card Payment</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalPrice}>${CartPrice || '0.00'}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeButton, isPlacingOrder ? styles.placeButtonDisabled : null]}
          onPress={placeOrder}
          disabled={isPlacingOrder}>
          {isPlacingOrder ? (
            <ActivityIndicator size="small" color="#000000" />
          ) : (
            <Text style={styles.placeButtonText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: SPACING.space_20,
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
  content: {
    paddingHorizontal: SPACING.space_20,
    paddingBottom: SPACING.space_24,
    gap: SPACING.space_20,
  },
  card: {
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderRadius: BORDERRADIUS.radius_20,
    borderWidth: 1,
    borderColor: '#5B4714',
    padding: SPACING.space_20,
  },
  sectionTitle: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_16,
    marginBottom: SPACING.space_10,
  },
  emptyText: {
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.space_8,
  },
  itemName: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
  itemPrice: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_14,
  },
  detail: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    marginTop: SPACING.space_8,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.primaryGreyHex,
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
  },
  totalPrice: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_20,
  },
  placeButton: {
    backgroundColor: ACCENT,
    borderRadius: BORDERRADIUS.radius_10,
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_12,
  },
  placeButtonDisabled: {
    opacity: 0.65,
  },
  placeButtonText: {
    color: '#000000',
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_14,
  },
});

export default CheckoutScreen;
