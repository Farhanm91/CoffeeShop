import React, {useEffect, useRef, useState} from 'react';
import {
  Alert,
  Animated,
  Easing,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {
  LiveOrder,
  OrderStatus,
  subscribeToOrderUpdates,
} from '../services/orderService';

const ACCENT = COLORS.primaryOrangeHex;

const orderSteps: OrderStatus[] = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Completed',
];

const getStepIndex = (status: OrderStatus) => {
  if (status === 'Cancelled') {
    return 0;
  }

  return Math.max(orderSteps.indexOf(status), 0);
};

const OrderTrackingScreen = ({navigation, route}: any) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [order, setOrder] = useState<LiveOrder | null>(null);
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>('Pending');

  const orderId = route?.params?.orderId || 'CS-2048';
  const orderNumber = order?.orderNumber || route?.params?.orderNumber || orderId;
  const amount = order?.total?.toFixed?.(2) || route?.params?.amount || '0.00';
  const itemCount =
    order?.items?.reduce(
      (total: number, item: any) => total + Number(item.quantity || 0),
      0,
    ) ||
    route?.params?.itemCount ||
    0;

  useEffect(() => {
    const unsubscribe = subscribeToOrderUpdates(
      orderId,
      liveOrder => {
        if (!liveOrder) {
          return;
        }

        setOrder(liveOrder);
        setCurrentStatus(liveOrder.status || 'Pending');
      },
      error => {
        Alert.alert(
          'Tracking unavailable',
          error.message || 'Unable to listen for order updates.',
        );
      },
    );

    return unsubscribe;
  }, [orderId]);

  useEffect(() => {
    const currentStep = getStepIndex(currentStatus);
    const progress =
      currentStatus === 'Cancelled'
        ? 0
        : currentStep / Math.max(orderSteps.length - 1, 1);

    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      if (currentStatus === 'Completed') {
        setTimeout(() => {
          navigation.replace('Order Succuess', {
            orderId,
            orderNumber,
            amount,
            itemCount,
          });
        }, 900);
      }
    });
  }, [
    amount,
    currentStatus,
    itemCount,
    navigation,
    orderId,
    orderNumber,
    progressAnim,
  ]);

  const currentStep = getStepIndex(currentStatus);
  const steps = orderSteps.map((status, index) => ({
    label: status,
    active: currentStatus !== 'Cancelled' && currentStep >= index,
  }));

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />

      <HeaderBar
        title="Order Tracking"
        showBackButton
        onBackPress={() => navigation.goBack()}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <View style={styles.card}>
        <Text style={styles.orderId}>Order ID: {orderNumber}</Text>
        <Text style={styles.destination}>Pickup at 241 Bean Street</Text>
        <Text style={styles.summaryText}>{itemCount} items - ${amount}</Text>
        <Text
          style={[
            styles.statusText,
            currentStatus === 'Cancelled' ? styles.statusCancelled : null,
          ]}>
          Status: {currentStatus}
          {order?.paymentStatus ? ` | Payment: ${order.paymentStatus}` : ''}
        </Text>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, {width: progressWidth}]} />
        </View>

        <View style={styles.stepsRow}>
          {steps.map(step => (
            <View key={step.label} style={styles.stepColumn}>
              <View
                style={[
                  styles.stepDot,
                  {
                    backgroundColor:
                      currentStatus === 'Cancelled'
                        ? COLORS.primaryRedHex
                        : step.active
                          ? ACCENT
                          : COLORS.primaryGreyHex,
                  },
                ]}
              />
              <Text
                style={[
                  styles.stepLabel,
                  step.active ? styles.stepLabelActive : null,
                ]}>
                {step.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => navigation.navigate('Tab')}>
        <Text style={styles.homeButtonText}>Back To Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
    paddingHorizontal: SPACING.space_20,
  },
  card: {
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderRadius: BORDERRADIUS.radius_20,
    borderWidth: 1,
    borderColor: '#5B4714',
    padding: SPACING.space_20,
    marginTop: SPACING.space_20,
  },
  orderId: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_16,
  },
  destination: {
    marginTop: SPACING.space_8,
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_regular,
  },
  summaryText: {
    marginTop: SPACING.space_8,
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_medium,
  },
  statusText: {
    marginTop: SPACING.space_8,
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_12,
  },
  statusCancelled: {
    color: COLORS.primaryRedHex,
  },
  progressTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: COLORS.primaryGreyHex,
    overflow: 'hidden',
    marginTop: SPACING.space_16,
    marginBottom: SPACING.space_16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: ACCENT,
  },
  stepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.space_12,
  },
  stepColumn: {
    flex: 1,
    alignItems: 'center',
  },
  stepDot: {
    width: SPACING.space_12,
    height: SPACING.space_12,
    borderRadius: SPACING.space_12,
    marginBottom: SPACING.space_8,
  },
  stepLabel: {
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_12,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: COLORS.primaryWhiteHex,
  },
  homeButton: {
    marginTop: SPACING.space_20,
    backgroundColor: ACCENT,
    borderRadius: BORDERRADIUS.radius_10,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
  },
  homeButtonText: {
    color: '#000000',
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_14,
  },
});

export default OrderTrackingScreen;
