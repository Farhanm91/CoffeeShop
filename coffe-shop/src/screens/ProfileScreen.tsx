import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import {GoogleSignin, statusCodes} from '@react-native-google-signin/google-signin';
import HeaderBar from '../components/HeaderBar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {useStore} from '../store/store';
import {ensureCustomerProfile} from '../services/orderService';

const ACCENT = COLORS.primaryOrangeHex;
const GOOGLE_WEB_CLIENT_ID = '272594426733-sc3m8u5lf9vikeqhr1gv9rua80puergj.apps.googleusercontent.com';

const formatAuthError = (error: any) => {
  const code = error?.code || '';
  if (code.includes('auth/email-already-in-use')) {
    return 'This email is already registered. Try logging in.';
  }
  if (code.includes('auth/invalid-email')) {
    return 'That email address is invalid.';
  }
  if (code.includes('auth/user-not-found')) {
    return 'No account found for this email.';
  }
  if (code.includes('auth/wrong-password')) {
    return 'Incorrect password. Please try again.';
  }
  if (code.includes('auth/too-many-requests')) {
    return 'Too many attempts. Try again in a few minutes.';
  }
  if (code.includes('auth/network-request-failed')) {
    return 'Network error. Check your connection and try again.';
  }
  return error?.message || 'Something went wrong. Please try again.';
};

const ProfileScreen = ({navigation}: any) => {
  const isAuthenticated = useStore((state: any) => state.isAuthenticated);
  const userEmail = useStore((state: any) => state.userEmail);
  const userPicture = useStore((state: any) => state.userPicture);
  const nightMode = useStore((state: any) => state.nightMode);
  const signInUser = useStore((state: any) => state.signInUser);
  const signOutUser = useStore((state: any) => state.signOutUser);
  const toggleNightMode = useStore((state: any) => state.toggleNightMode);

  const [email, setEmail] = useState(userEmail);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authStatus, setAuthStatus] = useState('Not signed in');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      offlineAccess: false,
    });

    const unsubscribe = auth().onAuthStateChanged(async user => {
      if (user?.email) {
        signInUser(user.email, user.photoURL || '');
        setAuthStatus('Signed in');
        try {
          await ensureCustomerProfile(user);
        } catch {
          setAuthStatus('Signed in. Profile sync pending.');
        }
      } else {
        signOutUser();
        setAuthStatus('Not signed in');
      }
      setErrorMessage('');
    });

    return unsubscribe;
  }, [signInUser, signOutUser]);

  const canSubmit = useMemo(
    () => email.includes('@') && password.trim().length >= 6,
    [email, password],
  );

  const handleEmailAuth = async () => {
    if (!canSubmit) {
      Alert.alert(
        'Invalid credentials',
        'Use a valid email and a password with at least 6 characters.',
      );
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setAuthStatus(authMode === 'signup' ? 'Creating account...' : 'Signing in...');
    try {
      if (authMode === 'signup') {
        await auth().createUserWithEmailAndPassword(email.trim(), password);
      } else {
        await auth().signInWithEmailAndPassword(email.trim(), password);
      }
      setPassword('');
    } catch (error: any) {
      const message = formatAuthError(error);
      setErrorMessage(message);
      setAuthStatus('Authentication failed');
      Alert.alert('Authentication failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMessage('');
    setAuthStatus('Connecting to Google...');
    try {
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      await GoogleSignin.signOut();
      const signInResult: any = await GoogleSignin.signIn();
      const idToken = signInResult?.idToken || signInResult?.data?.idToken;

      if (!idToken) {
        throw new Error('Unable to get Google ID token.');
      }

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      await auth().signInWithCredential(googleCredential);
    } catch (error: any) {
      if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
        setAuthStatus('Sign-in cancelled');
        return;
      }
      if (error?.code === statusCodes.IN_PROGRESS) {
        setAuthStatus('Sign-in already in progress');
        return;
      }
      if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        const message = 'Google Play services is missing or outdated on this device.';
        setErrorMessage(message);
        setAuthStatus('Google Play services issue');
        Alert.alert('Google Sign-In failed', message);
        return;
      }

      const message =
        error?.message?.includes('non-recoverable')
          ? 'Non-recoverable sign-in failure. Verify Google Play services, SHA-1, and that Google sign-in is enabled.'
          : formatAuthError(error);
      setErrorMessage(message);
      setAuthStatus('Google sign-in failed');
      Alert.alert('Google Sign-In failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.includes('@')) {
      Alert.alert('Invalid email', 'Enter your email first to reset password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setAuthStatus('Sending reset email...');
    try {
      await auth().sendPasswordResetEmail(email.trim());
      setAuthStatus('Password reset sent');
      Alert.alert('Password reset sent', 'Check your inbox to reset your password.');
    } catch (error: any) {
      const message = formatAuthError(error);
      setErrorMessage(message);
      setAuthStatus('Reset failed');
      Alert.alert('Reset failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    setErrorMessage('');
    setAuthStatus('Signing out...');
    try {
      await auth().signOut();
      await GoogleSignin.signOut();
      signOutUser();
    } catch {
      signOutUser();
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primaryBlackHex} barStyle="light-content" />
      <HeaderBar
        title="Profile"
        showBackButton
        onBackPress={() => navigation.goBack()}
        onCartPress={() => navigation.navigate('Cart')}
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Image
            source={
              userPicture
                ? {uri: userPicture}
                : require('../assets/app_images/avatar.png')
            }
            style={styles.avatar}
          />
          <Text style={styles.heroTitle}>CoffeeShop Account</Text>
          <Text style={styles.heroSubtitle}>
            {isAuthenticated ? userEmail : 'Sign up or log in to personalize your profile'}
          </Text>
          <Text style={styles.authStatusText}>{authStatus}</Text>
          {errorMessage ? (
            <Text style={styles.authErrorText}>{errorMessage}</Text>
          ) : null}
        </View>

        {!isAuthenticated ? (
          <View style={styles.formCard}>
            <View style={styles.segmentWrap}>
              <TouchableOpacity
                style={[
                  styles.segment,
                  authMode === 'login' ? styles.segmentActive : styles.segmentInactive,
                ]}
                onPress={() => setAuthMode('login')}>
                <Text
                  style={[
                    styles.segmentText,
                    authMode === 'login' && styles.segmentTextActive,
                  ]}>
                  Log In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segment,
                  authMode === 'signup' ? styles.segmentActive : styles.segmentInactive,
                ]}
                onPress={() => setAuthMode('signup')}>
                <Text
                  style={[
                    styles.segmentText,
                    authMode === 'signup' && styles.segmentTextActive,
                  ]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>User Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@email.com"
              placeholderTextColor={COLORS.primaryLightGreyHex}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="minimum 6 characters"
              placeholderTextColor={COLORS.primaryLightGreyHex}
              style={styles.input}
              secureTextEntry
              autoCapitalize="none"
            />

            <TouchableOpacity style={styles.forgotButton} onPress={handleForgotPassword}>
              <Text style={styles.forgotButtonText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonSolid} onPress={handleEmailAuth}>
              <Text style={styles.buttonSolidText}>
                {authMode === 'signup' ? 'Create account' : 'Continue'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonGhost} onPress={handleGoogleAuth}>
              <Text style={styles.buttonGhostText}>Continue with Google</Text>
            </TouchableOpacity>

            {loading && (
              <View style={styles.loaderWrap}>
                <ActivityIndicator size="small" color={ACCENT} />
              </View>
            )}
          </View>
        ) : (
          <View style={styles.formCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>User Email</Text>
              <Text style={styles.detailValue}>{userEmail}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Night Mode</Text>
              <Switch
                value={nightMode}
                onValueChange={toggleNightMode}
                thumbColor={nightMode ? ACCENT : COLORS.primaryLightGreyHex}
                trackColor={{false: COLORS.primaryGreyHex, true: '#6E2F11'}}
              />
            </View>

            <TouchableOpacity
              style={styles.listButton}
              onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.listButtonText}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.listButton}
              onPress={() => navigation.navigate('Support')}>
              <Text style={styles.listButtonText}>Support / Contact</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonSolid} onPress={handleSignOut}>
              <Text style={styles.buttonSolidText}>Sign Out</Text>
            </TouchableOpacity>

            {loading ? (
              <View style={styles.loaderWrap}>
                <ActivityIndicator size="small" color={ACCENT} />
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: SPACING.space_30,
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
    paddingBottom: SPACING.space_36,
    gap: SPACING.space_20,
  },
  heroCard: {
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderRadius: BORDERRADIUS.radius_20,
    borderWidth: 1,
    borderColor: '#6E2F11',
    padding: SPACING.space_20,
    alignItems: 'center',
  },
  avatar: {
    width: SPACING.space_36 * 2,
    height: SPACING.space_36 * 2,
    borderRadius: SPACING.space_36,
    borderWidth: 2,
    borderColor: ACCENT,
    marginBottom: SPACING.space_12,
  },
  heroTitle: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_20,
  },
  heroSubtitle: {
    marginTop: SPACING.space_8,
    color: COLORS.secondaryLightGreyHex,
    textAlign: 'center',
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
  },
  authStatusText: {
    marginTop: SPACING.space_10,
    color: COLORS.primaryWhiteHex,
    textAlign: 'center',
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_12,
  },
  authErrorText: {
    marginTop: SPACING.space_8,
    color: COLORS.primaryRedHex,
    textAlign: 'center',
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
  },
  formCard: {
    backgroundColor: COLORS.primaryDarkGreyHex,
    borderRadius: BORDERRADIUS.radius_20,
    padding: SPACING.space_20,
    gap: SPACING.space_12,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.primaryBlackHex,
    borderRadius: BORDERRADIUS.radius_10,
    borderWidth: 1,
    borderColor: COLORS.primaryGreyHex,
    padding: SPACING.space_4,
    marginBottom: SPACING.space_8,
  },
  segment: {
    flex: 1,
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_10,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: ACCENT,
  },
  segmentInactive: {
    backgroundColor: 'transparent',
  },
  segmentText: {
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_12,
  },
  segmentTextActive: {
    color: COLORS.primaryWhiteHex,
  },
  label: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
  input: {
    height: SPACING.space_36 * 1.4,
    borderRadius: BORDERRADIUS.radius_10,
    borderWidth: 1,
    borderColor: COLORS.primaryGreyHex,
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_regular,
    paddingHorizontal: SPACING.space_16,
    backgroundColor: COLORS.primaryBlackHex,
  },
  forgotButton: {
    alignSelf: 'flex-end',
  },
  forgotButtonText: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_12,
  },
  buttonGhost: {
    borderWidth: 1,
    borderColor: ACCENT,
    borderRadius: BORDERRADIUS.radius_10,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
  },
  buttonGhostText: {
    color: ACCENT,
    fontFamily: FONTFAMILY.poppins_semibold,
  },
  buttonSolid: {
    marginTop: SPACING.space_8,
    backgroundColor: ACCENT,
    borderRadius: BORDERRADIUS.radius_10,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
  },
  buttonSolidText: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_bold,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.space_8,
  },
  detailLabel: {
    color: COLORS.secondaryLightGreyHex,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
  },
  detailValue: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_14,
    maxWidth: '60%',
    textAlign: 'right',
  },
  listButton: {
    marginTop: SPACING.space_4,
    borderRadius: BORDERRADIUS.radius_10,
    borderWidth: 1,
    borderColor: COLORS.primaryGreyHex,
    paddingVertical: SPACING.space_12,
    paddingHorizontal: SPACING.space_12,
  },
  listButtonText: {
    color: COLORS.primaryWhiteHex,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
  loaderWrap: {
    marginTop: SPACING.space_10,
    alignItems: 'center',
  },
});

export default ProfileScreen;
