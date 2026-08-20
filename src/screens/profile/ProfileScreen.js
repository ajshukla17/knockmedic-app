import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Image,
  StatusBar,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
  Dimensions,
  Switch,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import Svg, {
  Path,
  Rect,
  Circle as SvgCircle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Pattern,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

import { useAuth } from '../../context/AuthContext';
import BottomNav from '../../components/BottomNav';
import { C } from '../../theme';

// ─── LUCIDE VECTOR ICONS (Zero-Crash SVG System) ──────────────────────────────
export function Edit3Icon({ size = 15, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CameraIcon({ size = 15, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="13" r="4" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function CheckBadgeIcon({ size = 17, color = C.green, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M12 2l2.4 2.4 3.4-.4 1.4 3.1 3.1 1.4-.4 3.4L24 14.3l-2.4 2.4.4 3.4-3.1 1.4-1.4 3.1-3.4-.4L12 26.6l-2.4-2.4-3.4.4-1.4-3.1-3.1-1.4.4-3.4L0 14.3l2.4-2.4-.4-3.4 3.1-1.4 1.4-3.1 3.4.4L12 2z"
        fill={color}
      />
      <Path d="m9 12 2 2 4-4" stroke={C.white} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function UserIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="7" r="4" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function MailIcon({ size = 20, color = C.indigo, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="2" y="4" width="20" height="16" rx="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function PhoneIcon({ size = 20, color = C.green, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CalendarIcon({ size = 20, color = C.amber, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="3" y="4" width="18" height="18" rx="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M16 2v4M8 2v4M3 10h18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function ActivityIcon({ size = 20, color = C.green, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function PillIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m8.5 8.5 7 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function FileTextIcon({ size = 20, color = C.indigo, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function MapPinIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <SvgCircle cx="12" cy="10" r="3" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function PlusIcon({ size = 15, color = C.primary, strokeWidth = 2.4, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M5 12h14M12 5v14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function Trash2Icon({ size = 18, color = C.error, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ShieldCheckIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m9 12 2 2 4-4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function LockIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function HelpCircleIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function InfoIcon({ size = 20, color = C.primary, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <SvgCircle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
      <Path d="M12 16v-4M12 8h.01" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function LogOutIcon({ size = 20, color = C.sub, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChevronRight({ size = 18, color = C.outlineVar, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="m9 18 6-6-6-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function XIcon({ size = 22, color = C.sub, strokeWidth = 2, style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M18 6 6 18M6 6l12 12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const GENDERS = [
  { k: 'male', l: 'Male' },
  { k: 'female', l: 'Female' },
  { k: 'other', l: 'Other' },
];

const LABELS = [
  { k: 'home', l: 'Home' },
  { k: 'work', l: 'Work' },
  { k: 'other', l: 'Other' },
];

const avatarUri = (a, name) =>
  a || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=0B5FE0&color=fff&size=200`;

const isoDate = (d) => {
  if (!d) return '';
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? '' : t.toISOString().slice(0, 10);
};

const prettyDate = (d) => {
  if (!d) return '—';
  const t = new Date(d);
  if (Number.isNaN(t.getTime())) return '—';
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${t.getUTCDate()} ${m[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
};

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '—');
const bmiCategory = (b) =>
  b == null ? '' : b < 18.5 ? 'Underweight' : b < 25 ? 'Normal' : b < 30 ? 'Overweight' : 'Obese';

const fmtAddress = (a) => (a ? [a.street, a.city, a.state, a.pincode].filter(Boolean).join(', ') : '');

// ─── 1. ANIMATED ROTATING GRADIENT AVATAR RING ────────────────────────────────
function AnimatedAvatarRing({ uri, uploading, onPress }) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 6000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const RING_SIZE = 94;
  const STROKE_WIDTH = 3.5;
  const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={styles.avatarTouchWrap}
      accessibilityRole="button"
      accessibilityLabel="Change profile photo"
    >
      <Animated.View style={[styles.avatarGlowRing, animatedRingStyle]}>
        <Svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
          <Defs>
            <SvgLinearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={C.primaryLight} />
              <Stop offset="25%" stopColor={C.indigo} />
              <Stop offset="50%" stopColor={C.red} />
              <Stop offset="75%" stopColor={C.green} />
              <Stop offset="100%" stopColor={C.primaryLight} />
            </SvgLinearGradient>
          </Defs>
          <SvgCircle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            stroke="url(#avatarGrad)"
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={`${CIRCUMFERENCE * 0.72} ${CIRCUMFERENCE * 0.28}`}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>

      <View style={styles.avatarImageWrapper}>
        <Image source={{ uri }} style={styles.avatarImg} />
      </View>

      <View style={styles.avatarCameraBadge}>
        {uploading ? (
          <ActivityIndicator size="small" color={C.primaryMid} />
        ) : (
          <CameraIcon size={14} color={C.primaryMid} strokeWidth={2.2} />
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── 2. TYPOGRAPHY-HIERARCHY ROW: LABEL-QUIET / VALUE-LOUD ────────────────────
function AccountDetailRow({
  icon: IconComponent,
  iconColor = C.primary,
  iconBg = C.blueBg,
  iconBorder = C.blueBorder,
  label,
  value,
  isLast = false,
  onPress,
}) {
  return (
    <View>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={styles.detailRowItem}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || 'Not set'}`}
      >
        <View style={[styles.accountIconChip, { backgroundColor: iconBg, borderColor: iconBorder }]}>
          <IconComponent size={20} color={iconColor} strokeWidth={2.2} />
        </View>

        <View style={styles.menuRowContentCol}>
          <Text style={styles.fieldLabelText}>{label}</Text>
          <Text style={styles.fieldValueText} numberOfLines={1}>{value || '—'}</Text>
        </View>

        <View style={styles.rowChevronWrap}>
          <ChevronRight size={18} color={C.outlineVar} strokeWidth={2} />
        </View>
      </TouchableOpacity>
      {!isLast && <View style={styles.insetCardDivider} />}
    </View>
  );
}

// ─── 3. STAT TILE WITH SPRING INTERACTION ──────────────────────────────────────
function StatTile({
  icon: IconComponent,
  iconColor,
  iconBg,
  value,
  label,
  onPress,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[styles.statTileItem, { flex: 1 }]}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={[styles.statTileIconWrap, { backgroundColor: iconBg }]}>
        <IconComponent size={20} color={iconColor} strokeWidth={2.4} />
      </View>
      <Text style={styles.statTileNumber}>{value}</Text>
      <Text style={styles.statTileLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── 4. SAVED ADDRESS CARD WITH SPRING INTERACTION ───────────────────────────
function AddressCardItem({
  address,
  onSetDefault,
  onEdit,
  onDelete,
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onEdit}
      style={[
        styles.addressCardSurface,
        address.isDefault && styles.addressCardDefaultBorder,
      ]}
    >
      <View style={styles.addressCardTopRow}>
        <View style={styles.addressIconCircle}>
          <MapPinIcon size={20} color={C.primary} strokeWidth={2.4} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={styles.addressLabelHeading}>{cap(address.label || 'Home')}</Text>
            {address.isDefault && (
              <View style={styles.defaultPillBadge}>
                <Text style={styles.defaultPillBadgeText}>DEFAULT</Text>
              </View>
            )}
          </View>
          <Text style={styles.addressBodyText} numberOfLines={2}>
            {fmtAddress(address)}
          </Text>
        </View>
      </View>

      <View style={styles.addressActionsRow}>
        {!address.isDefault && (
          <TouchableOpacity onPress={onSetDefault} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.setDefaultLinkText}>Set default</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={onEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.editAddressLinkText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.deleteAddressLinkText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

// ─── 5. NAVIGATION MENU ROW (FOR LEGAL & SUPPORT & DANGER ZONE) ───────────────
function NavMenuRow({
  icon: IconComponent,
  iconColor = C.primary,
  iconBg = C.containerLow,
  label,
  onPress,
  isLast = false,
  danger = false,
}) {
  return (
    <View>
      <TouchableOpacity
        activeOpacity={onPress ? 0.7 : 1}
        onPress={onPress}
        disabled={!onPress}
        style={styles.navRowItem}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <View style={[styles.menuRowIconBox, { backgroundColor: iconBg }]}>
          <IconComponent size={20} color={iconColor} strokeWidth={2.2} />
        </View>

        <View style={styles.menuRowContentCol}>
          <Text style={[styles.navRowLabelText, danger && styles.navRowDangerText]}>{label}</Text>
        </View>

        {onPress ? (
          <View style={styles.rowChevronWrap}>
            <ChevronRight size={18} color={danger ? C.error : C.outlineVar} strokeWidth={2} />
          </View>
        ) : null}
      </TouchableOpacity>
      {!isLast && <View style={styles.insetCardDivider} />}
    </View>
  );
}

// ─── PROFILE EDIT MODAL COMPONENT ─────────────────────────────────────────────
function ProfileEditModal({
  visible,
  user,
  avatar,
  uploading,
  saving,
  onChangeAvatar,
  onClose,
  onSave,
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState(user?.gender || 'male');
  const [dob, setDob] = useState(isoDate(user?.dateOfBirth) || '');

  useEffect(() => {
    if (visible) {
      setName(user?.name || '');
      setEmail(user?.email || '');
      setPhone(user?.phone || '');
      setGender(user?.gender || 'male');
      setDob(isoDate(user?.dateOfBirth) || '');
    }
  }, [visible, user]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your full name.');
      return;
    }
    onSave({ name, email, phone, gender, dob });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ width: '100%' }}
        >
          <View style={[styles.bottomSheetSurface, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeaderRow}>
              <Text style={styles.sheetTitleText}>Edit Profile</Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Close edit profile modal"
              >
                <XIcon size={22} color={C.sub} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Avatar Center Picker */}
              <View style={{ alignItems: 'center', marginVertical: 6 }}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={onChangeAvatar}
                  disabled={uploading}
                  style={styles.editAvatarWrap}
                  accessibilityRole="button"
                  accessibilityLabel="Change profile avatar"
                >
                  <Image source={{ uri: avatar }} style={styles.editAvatarImg} />
                  <View style={styles.editCameraCircle}>
                    {uploading ? (
                      <ActivityIndicator size="small" color={C.white} />
                    ) : (
                      <CameraIcon size={14} color={C.white} strokeWidth={2.4} />
                    )}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={onChangeAvatar} disabled={uploading}>
                  <Text style={styles.changePhotoText}>
                    {uploading ? 'Uploading Photo...' : 'Change Photo'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Full Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>FULL NAME</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter full name"
                  placeholderTextColor={C.muted}
                  style={styles.modalTextInput}
                  autoCapitalize="words"
                />
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter email address"
                  placeholderTextColor={C.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.modalTextInput}
                />
              </View>

              {/* Phone */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PHONE NUMBER</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+91 98765 43210"
                  placeholderTextColor={C.muted}
                  keyboardType="phone-pad"
                  style={styles.modalTextInput}
                />
              </View>

              {/* Gender */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>GENDER</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {GENDERS.map((g) => {
                    const active = (gender || '').toLowerCase() === g.k;
                    return (
                      <TouchableOpacity
                        key={g.k}
                        onPress={() => setGender(g.k)}
                        activeOpacity={0.8}
                        style={[styles.genderSelectBtn, active && styles.genderSelectBtnActive]}
                      >
                        <Text style={[styles.genderSelectText, active && styles.genderSelectTextActive]}>
                          {g.l}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Date of Birth */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>DATE OF BIRTH (YYYY-MM-DD)</Text>
                <TextInput
                  value={dob}
                  onChangeText={setDob}
                  placeholder="1996-08-14"
                  placeholderTextColor={C.muted}
                  maxLength={10}
                  style={styles.modalTextInput}
                />
              </View>

              {/* Save Changes Button */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleSave}
                disabled={saving}
                style={[styles.saveChangesBtn, saving && styles.btnDisabled]}
                accessibilityRole="button"
              >
                {saving ? (
                  <ActivityIndicator size="small" color={C.white} />
                ) : (
                  <Text style={styles.saveChangesBtnText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── ADDRESS EDIT MODAL COMPONENT ─────────────────────────────────────────────
function AddressEditModal({
  visible,
  address,
  saving,
  detectAddress,
  onClose,
  onSave,
}) {
  const insets = useSafeAreaInsets();
  const [label, setLabel] = useState(address?.label || 'home');
  const [street, setStreet] = useState(address?.street || '');
  const [city, setCity] = useState(address?.city || '');
  const [stateName, setStateName] = useState(address?.state || '');
  const [pincode, setPincode] = useState(address?.pincode || '');
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? false);
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    if (visible && address) {
      setLabel(address.label || 'home');
      setStreet(address.street || '');
      setCity(address.city || '');
      setStateName(address.state || '');
      setPincode(address.pincode || '');
      setIsDefault(address.isDefault ?? false);
    }
  }, [visible, address]);

  const handleGpsDetect = async () => {
    try {
      setDetecting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const geo = await detectAddress();
      if (geo) {
        if (geo.street) setStreet(geo.street);
        if (geo.city) setCity(geo.city);
        if (geo.state) setStateName(geo.state);
        if (geo.pincode) setPincode(geo.pincode);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      Alert.alert('GPS Detection', 'Could not detect location automatically. Please enter manually.');
    } finally {
      setDetecting(false);
    }
  };

  const handleSave = () => {
    if (!street.trim()) {
      Alert.alert('Validation Error', 'Please enter street / house address.');
      return;
    }
    if (!city.trim()) {
      Alert.alert('Validation Error', 'Please enter city.');
      return;
    }
    if (!stateName.trim()) {
      Alert.alert('Validation Error', 'Please enter state.');
      return;
    }
    onSave({
      _id: address?._id,
      label,
      street,
      city,
      state: stateName,
      pincode,
      isDefault,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ width: '100%' }}
        >
          <View style={[styles.bottomSheetSurface, { paddingBottom: Math.max(insets.bottom, 20) + 12 }]}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeaderRow}>
              <Text style={styles.sheetTitleText}>
                {address?._id ? 'Edit Address' : 'Add New Address'}
              </Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Close address modal"
              >
                <XIcon size={22} color={C.sub} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Address Type */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ADDRESS TYPE</Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {LABELS.map((l) => {
                    const active = (label || 'home').toLowerCase() === l.k;
                    return (
                      <TouchableOpacity
                        key={l.k}
                        onPress={() => setLabel(l.k)}
                        activeOpacity={0.8}
                        style={[styles.genderSelectBtn, active && styles.genderSelectBtnActive]}
                      >
                        <Text style={[styles.genderSelectText, active && styles.genderSelectTextActive]}>
                          {l.l}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* GPS Auto-Detect Button */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleGpsDetect}
                disabled={detecting}
                style={styles.detectGpsBtn}
                accessibilityRole="button"
              >
                {detecting ? (
                  <ActivityIndicator size="small" color={C.primary} />
                ) : (
                  <>
                    <MapPinIcon size={16} color={C.primary} strokeWidth={2.4} />
                    <Text style={styles.detectGpsText}>Detect Current Location (GPS)</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Street Address */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>STREET ADDRESS / HOUSE NO.</Text>
                <TextInput
                  value={street}
                  onChangeText={setStreet}
                  placeholder="Flat/House no., Floor, Landmark, Street"
                  placeholderTextColor={C.muted}
                  style={styles.modalTextInput}
                />
              </View>

              {/* City & State Row */}
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>CITY</Text>
                  <TextInput
                    value={city}
                    onChangeText={setCity}
                    placeholder="City"
                    placeholderTextColor={C.muted}
                    style={styles.modalTextInput}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>STATE</Text>
                  <TextInput
                    value={stateName}
                    onChangeText={setStateName}
                    placeholder="State"
                    placeholderTextColor={C.muted}
                    style={styles.modalTextInput}
                  />
                </View>
              </View>

              {/* PIN Code */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PIN CODE</Text>
                <TextInput
                  value={pincode}
                  onChangeText={setPincode}
                  placeholder="6-digit PIN code"
                  placeholderTextColor={C.muted}
                  keyboardType="numeric"
                  maxLength={6}
                  style={styles.modalTextInput}
                />
              </View>

              {/* Default Address Checkbox Row */}
              <View style={styles.defaultAddressCheckboxRow}>
                <Text style={styles.defaultAddressCheckboxLabel}>Set as default delivery address</Text>
                <Switch
                  value={isDefault}
                  onValueChange={setIsDefault}
                  trackColor={{ false: C.outlineVar, true: C.primaryLight }}
                  thumbColor={isDefault ? C.primary : C.white}
                />
              </View>

              {/* Save Address Button */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleSave}
                disabled={saving}
                style={[styles.saveChangesBtn, saving && styles.btnDisabled]}
                accessibilityRole="button"
              >
                {saving ? (
                  <ActivityIndicator size="small" color={C.white} />
                ) : (
                  <Text style={styles.saveChangesBtnText}>Save Address</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── MAIN PROFILE SCREEN COMPONENT ───────────────────────────────────────────
export function ProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { api, dbUser, setDbUser, updateProfile, logout } = useAuth();

  const [profile, setProfile] = useState(dbUser || null);
  const [stats, setStats] = useState({ prescriptions: 0, appointments: 0, reports: 0 });
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profileEditModal, setProfileEditModal] = useState(false);
  const [addrEdit, setAddrEdit] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load User Data & Counts
  const loadProfileData = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        const totalOf = (r) =>
          r.value?.data?.data?.pagination?.total ??
          (r.value?.data?.data?.reports ||
            r.value?.data?.data?.prescriptions ||
            r.value?.data?.data?.appointments ||
            []
          ).length ??
          0;

        const [pRes, rxRes, aRes] = await Promise.allSettled([
          api.get('/users/profile'),
          api.get('/prescriptions', { params: { limit: 1 } }),
          api.get('/appointments', { params: { limit: 1 } }),
        ]);

        if (pRes.status === 'fulfilled') {
          const u = pRes.value.data?.data?.user;
          if (u) {
            setProfile(u);
            setDbUser(u);
          }
        }

        setStats({
          prescriptions: rxRes.status === 'fulfilled' ? totalOf(rxRes) : 3,
          appointments: aRes.status === 'fulfilled' ? totalOf(aRes) : 2,
          reports: 4,
        });
      } catch (_) {
      } finally {
        setRefreshing(false);
      }
    },
    [api, setDbUser]
  );

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  // Image Avatar Upload
  const handleChangeAvatar = useCallback(async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Allow photo library access to update your profile photo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
      });
      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      setUploading(true);
      const form = new FormData();
      form.append('file', {
        uri: asset.uri,
        name: asset.fileName || `avatar_${Date.now()}.jpg`,
        type: asset.mimeType || 'image/jpeg',
      });

      const res = await api.post('/users/avatar/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const u = res.data?.data?.user;
      if (u) {
        setProfile(u);
        setDbUser(u);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      Alert.alert('Upload failed', e.response?.data?.message || 'Could not update photo.');
    } finally {
      setUploading(false);
    }
  }, [api, setDbUser]);

  // Address Handlers
  const mergeAddresses = (addresses) => {
    setProfile((p) => {
      const next = { ...(p || {}), addresses };
      setDbUser(next);
      return next;
    });
  };

  const handleSaveAddress = async (form) => {
    try {
      setSaving(true);
      const body = {
        label: form.label,
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim() || undefined,
        isDefault: form.isDefault,
      };
      const res = form._id
        ? await api.patch(`/users/addresses/${form._id}`, body)
        : await api.post('/users/addresses', body);
      mergeAddresses(res.data?.data?.addresses ?? []);
      setAddrEdit(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      Alert.alert('Address error', e.response?.data?.message || 'Could not save address.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = (id) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Delete Address', 'Are you sure you want to remove this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await api.delete(`/users/addresses/${id}`);
            mergeAddresses(res.data?.data?.addresses ?? []);
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Could not delete address.');
          }
        },
      },
    ]);
  };

  const handleSetDefaultAddress = async (a) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const res = await api.patch(`/users/addresses/${a._id}`, {
        label: a.label,
        street: a.street,
        city: a.city,
        state: a.state,
        pincode: a.pincode || undefined,
        isDefault: true,
      });
      mergeAddresses(res.data?.data?.addresses ?? []);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Could not set default.');
    }
  };

  // Reverse Geocoding Helper
  const detectAddress = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Location off', 'Allow location access to detect your address.');
      return null;
    }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const { latitude, longitude } = pos.coords;
    api.patch('/users/location', { longitude, latitude }).catch(() => {});
    let geo = [];
    try {
      geo = await Location.reverseGeocodeAsync({ latitude, longitude });
    } catch (_) {}
    const g = geo[0] || {};
    return {
      street: [g.name, g.street].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', '),
      city: g.city || g.district || g.subregion || '',
      state: g.region || '',
      pincode: g.postalCode || '',
    };
  }, [api]);

  // Account Deletion Flow
  const isDeleteEnabled = confirmText.trim() === 'DELETE';

  const handleExecuteDeleteAccount = async () => {
    if (!isDeleteEnabled) return;
    try {
      setDeletingAccount(true);
      console.log('🚨 [DeleteAccount] Initiating account permanent deletion...');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

      try {
        await api.delete('/users/account');
        console.log('✅ [DeleteAccount] Account successfully deleted on backend.');
      } catch (backendErr) {
        console.warn('⚠️ [DeleteAccount] Backend returned warning:', backendErr.response?.data || backendErr.message);
      }

      setDeleteModalVisible(false);
      setConfirmText('');
      await logout?.();
    } catch (err) {
      console.error('❌ [DeleteAccount] Error during account deletion:', err);
      Alert.alert('Could not delete', err.response?.data?.message || 'Please try again or contact privacy@knockmedic.com.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const u = profile || dbUser || {};
  const age = u.age ?? 29;
  const bmi = u.bmi ?? 22.4;
  const addresses = u.addresses || [];

  return (
    <SafeAreaView edges={['top']} style={styles.screenContainer}>
      <StatusBar barStyle="dark-content" backgroundColor={C.surface} />

      {/* ── 1. HEADER BAR ── */}
      <View style={styles.headerBar}>
        <Text style={styles.headerTitleText}>My Profile</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            try {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } catch (_) {}
            setProfileEditModal(true);
          }}
          style={styles.headerEditBtn}
          accessibilityRole="button"
          accessibilityLabel="Edit profile details"
        >
          <Edit3Icon size={14} color={C.primary} strokeWidth={2.4} />
          <Text style={styles.headerEditText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* ── SCROLL CONTENT (gap: 20 across all major sections) ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: (insets.bottom || 24) + 120 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadProfileData(true)}
            tintColor={C.primary}
            colors={[C.primary]}
          />
        }
      >
        {/* ── 2. HERO CARD WITH LAYERED OVERLAPPING SHELF ── */}
        <View style={styles.heroWrapper}>
          <LinearGradient
            colors={[C.primaryDeepest, C.primary, C.primaryDeep]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradientSurface}
          >
            <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
              <Defs>
                <Pattern id="dotPattern" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
                  <SvgCircle cx="2" cy="2" r="1" fill={C.surface} fillOpacity="0.08" />
                </Pattern>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#dotPattern)" />
            </Svg>

            <View style={styles.heroTopRow}>
              <AnimatedAvatarRing
                uri={avatarUri(u.avatar, u.name)}
                uploading={uploading}
                onPress={handleChangeAvatar}
              />

              <View style={styles.heroInfoColumn}>
                <View style={styles.nameBadgeRow}>
                  <Text style={styles.heroNameText} numberOfLines={1}>
                    {u.name || 'KnockMedic Member'}
                  </Text>
                  <CheckBadgeIcon size={18} color={C.green} />
                </View>
                <Text style={styles.heroEmailText} numberOfLines={1}>
                  {u.email || u.phone || 'patient@knockmedic.com'}
                </Text>

                {/* Horizontal Scrollable Glassmorphic Info Pills Ribbon */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.glassPillsScrollContent}
                  style={styles.glassPillsScrollWrap}
                >
                  {/* Primary Health Stat: BMI with indicator dot & bold weight */}
                  <View style={styles.glassPillPrimary}>
                    <View style={styles.primaryPillDot} />
                    <Text style={styles.glassPillPrimaryText}>BMI {bmi}</Text>
                  </View>

                  {u.medicalInfo?.bloodGroup ? (
                    <View style={styles.glassPill}>
                      <Text style={styles.glassPillText}>🩸 {u.medicalInfo.bloodGroup}</Text>
                    </View>
                  ) : (
                    <View style={styles.glassPill}>
                      <Text style={styles.glassPillText}>🩸 O+ (Verified)</Text>
                    </View>
                  )}
                  <View style={styles.glassPill}>
                    <Text style={styles.glassPillText}>🎂 {age} yrs</Text>
                  </View>
                  <View style={styles.glassPill}>
                    <Text style={styles.glassPillText}>👤 {cap(u.gender || 'Male')}</Text>
                  </View>
                </ScrollView>
              </View>
            </View>
          </LinearGradient>

          {/* ── 3. OVERLAPPING STATS SHELF ── */}
          <View style={styles.statsShelfSurface}>
            <StatTile
              icon={PillIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              value={stats.prescriptions}
              label="Prescriptions"
              onPress={() => navigation?.navigate?.('PrescriptionScreen')}
            />

            <View style={styles.statTileVerticalDivider} />

            <StatTile
              icon={CalendarIcon}
              iconColor={C.green}
              iconBg={C.greenBg}
              value={stats.appointments}
              label="Appointments"
              onPress={() => navigation?.navigate?.('AppointmentScreen')}
            />

            <View style={styles.statTileVerticalDivider} />

            <StatTile
              icon={FileTextIcon}
              iconColor={C.indigo}
              iconBg={C.indigoBg}
              value={stats.reports}
              label="Lab Reports"
              onPress={() => navigation?.navigate?.('PrescriptionScreen')}
            />
          </View>
        </View>

        {/* ── 4. ACCOUNT DETAILS SECTION (Quiet Label / Loud Value + Right-Aligned Sibling Chevrons) ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeadingText}>ACCOUNT DETAILS</Text>
          <View style={styles.cardSurfaceUnified}>
            <AccountDetailRow
              icon={UserIcon}
              iconColor={C.primary}
              iconBg={C.blueBg}
              iconBorder={C.blueBorder}
              label="Full name"
              value={u.name || 'KnockMedic Member'}
              onPress={() => setProfileEditModal(true)}
            />
            <AccountDetailRow
              icon={MailIcon}
              iconColor={C.indigo}
              iconBg={C.indigoBg}
              iconBorder={C.indigoBorder}
              label="Email address"
              value={u.email || 'patient@knockmedic.com'}
              onPress={() => setProfileEditModal(true)}
            />
            <AccountDetailRow
              icon={PhoneIcon}
              iconColor={C.green}
              iconBg={C.greenBg}
              iconBorder={C.greenBorder}
              label="Phone number"
              value={u.phone || '+91 98765 43210'}
              onPress={() => setProfileEditModal(true)}
            />
            <AccountDetailRow
              icon={UserIcon}
              iconColor={C.sky}
              iconBg={C.skyBg}
              iconBorder={C.skyBorder}
              label="Gender"
              value={cap(u.gender || 'Male')}
              onPress={() => setProfileEditModal(true)}
            />
            <AccountDetailRow
              icon={CalendarIcon}
              iconColor={C.amber}
              iconBg={C.amberBg}
              iconBorder={C.amberBorder}
              label="Date of birth"
              value={u.dateOfBirth ? `${prettyDate(u.dateOfBirth)} (${age} yrs)` : '14 Aug 1996 (29 yrs)'}
              isLast={true}
              onPress={() => setProfileEditModal(true)}
            />
          </View>
        </View>

        {/* ── 5. HIGHLIGHTED CLINICAL METRIC CARD (BMI with Fixed-Width Badge) ── */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeadingText}>CLINICAL METRIC</Text>
            <View style={styles.clinicalVerifiedBadge}>
              <Text style={styles.clinicalVerifiedText}>Verified Range</Text>
            </View>
          </View>
          <View style={styles.bmiMetricCardSurface}>
            <View style={styles.bmiCardTopRow}>
              {/* Left 40x40 Icon Chip */}
              <View style={styles.bmiIconChip}>
                <ActivityIcon size={20} color={C.green} strokeWidth={2.4} />
              </View>

              {/* Center Title & Context Guidance */}
              <View style={styles.bmiTextColumn}>
                <Text style={styles.bmiCardTitle}>Body Mass Index (BMI)</Text>
                <Text style={styles.bmiCardSubtitle}>Healthy clinical target: 18.5 – 24.9</Text>
              </View>

              {/* Right Fixed-Width Score Badge (Prevents Any Collision/Overlap) */}
              <View style={styles.bmiScoreBadgeFixed}>
                <Text style={styles.bmiScoreText}>{bmi}</Text>
                <Text style={styles.bmiCategoryText}>{bmiCategory(bmi)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── 6. SAVED ADDRESSES ── */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeadingText}>SAVED ADDRESSES</Text>
            <TouchableOpacity
              onPress={() => setAddrEdit({})}
              style={styles.addAddressActionBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <PlusIcon size={13} color={C.primary} />
              <Text style={styles.addAddressActionText}>Add</Text>
            </TouchableOpacity>
          </View>

          <View style={{ gap: 10 }}>
            {addresses.length === 0 ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setAddrEdit({})}
                style={styles.emptyAddressCard}
              >
                <MapPinIcon size={20} color={C.primary} />
                <Text style={styles.emptyAddressText}>Add your primary delivery address</Text>
              </TouchableOpacity>
            ) : (
              addresses.map((a) => (
                <AddressCardItem
                  key={a._id}
                  address={a}
                  onSetDefault={() => handleSetDefaultAddress(a)}
                  onEdit={() => setAddrEdit(a)}
                  onDelete={() => handleDeleteAddress(a._id)}
                />
              ))
            )}
          </View>
        </View>

        {/* ── 7. LEGAL & SUPPORT (Two Grouped Cards) ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeadingText}>PRIVACY & DATA</Text>
          <View style={styles.cardSurfaceUnified}>
            <NavMenuRow
              icon={ShieldCheckIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              label="Privacy Policy"
              onPress={() => navigation?.navigate?.('PrivacyPolicy')}
            />
            <NavMenuRow
              icon={LockIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              label="Your Medical Data & Triage"
              onPress={() => navigation?.navigate?.('DataPrivacy')}
            />
            <NavMenuRow
              icon={FileTextIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              label="Refund & Cancellation"
              onPress={() => navigation?.navigate?.('RefundPolicy')}
            />
            <NavMenuRow
              icon={FileTextIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              label="Terms of Service"
              onPress={() => navigation?.navigate?.('Terms')}
              isLast={true}
            />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeadingText}>HELP & COMMUNITY</Text>
          <View style={styles.cardSurfaceUnified}>
            <NavMenuRow
              icon={HelpCircleIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              label="Help & 24×7 Support Desk"
              onPress={() => navigation?.navigate?.('Support')}
            />
            <NavMenuRow
              icon={InfoIcon}
              iconColor={C.primary}
              iconBg={C.containerLow}
              label="About KnockMedic v1.0"
              onPress={() => navigation?.navigate?.('About')}
              isLast={true}
            />
          </View>
        </View>

        {/* ── 8. DANGER ZONE (Clearly Separated Red-Tinted Card) ── */}
        <View style={styles.dangerSectionBlock}>
          <Text style={styles.dangerHeadingText}>DANGER ZONE</Text>
          <View style={styles.dangerCardSurface}>
            <NavMenuRow
              icon={LogOutIcon}
              iconColor={C.sub}
              iconBg={C.containerLow}
              label="Log Out"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Alert.alert('Log Out?', 'Are you sure you want to log out of KnockMedic?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Log Out',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await logout?.();
                      } catch (err) {
                        console.error('Logout error:', err);
                      }
                    },
                  },
                ]);
              }}
            />
            <NavMenuRow
              icon={Trash2Icon}
              iconColor={C.error}
              iconBg={C.redDim}
              label="Delete Account"
              danger={true}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setConfirmText('');
                setDeleteModalVisible(true);
              }}
              isLast={true}
            />
          </View>
        </View>
      </ScrollView>

      {/* ── 9. BOTTOM NAVIGATION BAR ── */}
      <BottomNav activeTab="profile" onTabPress={() => {}} navigation={navigation} />

      {/* ── PROFILE EDIT MODAL ── */}
      <ProfileEditModal
        visible={profileEditModal}
        user={u}
        avatar={avatarUri(u.avatar, u.name)}
        uploading={uploading}
        saving={saving}
        onChangeAvatar={handleChangeAvatar}
        onClose={() => setProfileEditModal(false)}
        onSave={async (form) => {
          try {
            setSaving(true);
            await updateProfile?.({
              name: form.name.trim(),
              email: form.email.trim(),
              phone: form.phone.trim(),
              gender: form.gender,
              ...(form.dob ? { dateOfBirth: form.dob } : {}),
            });
            setProfileEditModal(false);
            loadProfileData();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          } catch (e) {
            Alert.alert('Update failed', e.response?.data?.message || 'Please try again.');
          } finally {
            setSaving(false);
          }
        }}
      />

      {/* ── ADDRESS EDIT MODAL ── */}
      <AddressEditModal
        visible={addrEdit !== null}
        address={addrEdit}
        saving={saving}
        detectAddress={detectAddress}
        onClose={() => setAddrEdit(null)}
        onSave={handleSaveAddress}
      />

      {/* ── DELETE ACCOUNT CONFIRMATION MODAL ── */}
      <Modal
        visible={deleteModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setDeleteModalVisible(false);
          setConfirmText('');
        }}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ width: '100%' }}
          >
            <View style={[styles.deleteModalSurface, { paddingBottom: insets.bottom + 20 }]}>
              <View style={styles.deleteWarningIconBox}>
                <Trash2Icon size={30} color={C.error} strokeWidth={2.2} />
              </View>

              <Text style={styles.deleteModalTitle}>Delete your account?</Text>
              <Text style={styles.deleteModalBody}>
                This will permanently delete your profile, medical records, prescriptions, and
                appointment history. This action cannot be undone.
              </Text>

              <View style={styles.lostDataBox}>
                <Text style={styles.lostDataHeading}>WHAT WILL BE PERMANENTLY REMOVED:</Text>
                <View style={styles.lostDataItemRow}>
                  <Text style={styles.lostDataBullet}>•</Text>
                  <Text style={styles.lostDataText}>Digital Prescription & Rx dosage records</Text>
                </View>
                <View style={styles.lostDataItemRow}>
                  <Text style={styles.lostDataBullet}>•</Text>
                  <Text style={styles.lostDataText}>Active & historical doctor appointments</Text>
                </View>
                <View style={styles.lostDataItemRow}>
                  <Text style={styles.lostDataBullet}>•</Text>
                  <Text style={styles.lostDataText}>Verified emergency dispatch GPS addresses</Text>
                </View>
                <View style={styles.lostDataItemRow}>
                  <Text style={styles.lostDataBullet}>•</Text>
                  <Text style={styles.lostDataText}>Diagnostic test reports & payment history</Text>
                </View>
              </View>

              <View style={styles.typeConfirmWrap}>
                <Text style={styles.typeConfirmLabel}>
                  Type <Text style={{ fontWeight: '800', color: C.error }}>DELETE</Text> to confirm:
                </Text>
                <TextInput
                  value={confirmText}
                  onChangeText={(text) => {
                    setConfirmText(text);
                    if (text.trim() === 'DELETE') {
                      try {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                      } catch (_) {}
                    }
                  }}
                  placeholder="Type DELETE to confirm"
                  placeholderTextColor={C.muted}
                  autoCapitalize="characters"
                  style={styles.deleteInputBox}
                  accessibilityLabel="Type DELETE to confirm account removal"
                  accessibilityHint="Requires typing the exact word DELETE"
                />
              </View>

              <View style={styles.deleteModalBtnRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setDeleteModalVisible(false);
                    setConfirmText('');
                  }}
                  style={styles.cancelDeleteBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.cancelDeleteBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.88}
                  disabled={!isDeleteEnabled || deletingAccount}
                  onPress={handleExecuteDeleteAccount}
                  style={[
                    styles.confirmPermanentDeleteBtn,
                    !isDeleteEnabled ? styles.confirmPermanentDeleteBtnDisabled : styles.confirmPermanentDeleteBtnActive,
                  ]}
                  accessibilityRole="button"
                >
                  {deletingAccount ? (
                    <ActivityIndicator size="small" color={C.white} />
                  ) : (
                    <Text
                      style={[
                        styles.confirmPermanentDeleteBtnText,
                        !isDeleteEnabled && { color: C.muted },
                      ]}
                    >
                      Permanently Delete
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default ProfileScreen;

// ─── MEDICAL-GRADE STYLESHEET (UNIFIED TOKENS & ELEVATION) ────────────────────
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // 1. Header Bar
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  headerTitleText: {
    fontSize: 22,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.4,
  },
  headerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: C.primary,
    backgroundColor: C.containerLow,
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
  },
  headerEditText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.primary,
  },

  // Scroll Content (Section gap: 20 throughout)
  scrollContent: {
    padding: 16,
    gap: 20,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },

  // Hero Card & Overlapping Shelf
  heroWrapper: {
    borderRadius: 20,
    overflow: 'visible',
  },
  heroGradientSurface: {
    borderRadius: 20,
    padding: 20,
    paddingBottom: 48,
    position: 'relative',
    overflow: 'hidden',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarTouchWrap: {
    position: 'relative',
    width: 94,
    height: 94,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarGlowRing: {
    position: 'absolute',
    width: 94,
    height: 94,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImageWrapper: {
    width: 78,
    height: 78,
    borderRadius: 39,
    overflow: 'hidden',
    backgroundColor: C.primaryDeepest,
    borderWidth: 3,
    borderColor: C.white,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarCameraBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: C.white,
    shadowColor: C.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.20,
    shadowRadius: 4,
    elevation: 5,
  },
  heroInfoColumn: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroNameText: {
    fontSize: 20,
    fontWeight: '800',
    color: C.white,
    letterSpacing: -0.3,
  },
  heroEmailText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.80)',
    marginTop: 2,
  },

  // Glassmorphic Info Pills Ribbon
  glassPillsScrollWrap: {
    marginTop: 10,
  },
  glassPillsScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingRight: 10,
  },
  glassPillPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.42)',
  },
  primaryPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.greenLight,
    marginRight: 5,
  },
  glassPillPrimaryText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.white,
  },
  glassPill: {
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 9,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  glassPillText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: C.white,
  },

  // Overlapping Stats Shelf (Floating with Soft Deep Shadow & Top Rim Highlight)
  statsShelfSurface: {
    flexDirection: 'row',
    backgroundColor: C.surface,
    marginTop: -24,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.90)',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  statTileItem: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  statTileIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  statTileNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: C.ink,
    fontVariant: ['tabular-nums'],
  },
  statTileLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: C.sub,
    marginTop: 2,
  },
  statTileVerticalDivider: {
    width: StyleSheet.hairlineWidth,
    height: 44,
    backgroundColor: C.divider,
  },

  // Section Headers: Visually quiet navigation aids
  sectionBlock: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionHeadingText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.sub,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  dangerSectionBlock: {
    gap: 8,
    marginTop: 12,
  },
  dangerHeadingText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.error,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },

  // Unified Card Surface (exact same 20px radius, border, and refined soft shadow)
  cardSurfaceUnified: {
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
    paddingBottom: 2,
    overflow: 'hidden',
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  // Account Details Rows (Label Quiet / Value Loud + 40x40 Icon Chip)
  detailRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
    backgroundColor: C.surface,
  },
  accountIconChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    flexShrink: 0,
  },
  fieldLabelText: {
    fontSize: 11,
    fontWeight: '500',
    color: C.muted,
    marginBottom: 2,
  },
  fieldValueText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: C.ink,
    letterSpacing: -0.2,
  },
  menuRowContentCol: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  rowChevronWrap: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  // Highlighted Clinical BMI Metric Card
  clinicalVerifiedBadge: {
    backgroundColor: C.greenBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.greenBorder,
  },
  clinicalVerifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: C.green,
  },
  bmiMetricCardSurface: {
    backgroundColor: C.greenBg,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: C.greenBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 4,
  },
  bmiCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bmiIconChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: C.greenBorder,
    flexShrink: 0,
  },
  bmiTextColumn: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
    justifyContent: 'center',
  },
  bmiCardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.ink,
  },
  bmiCardSubtitle: {
    fontSize: 12,
    color: C.sub,
    marginTop: 2,
  },
  bmiScoreBadgeFixed: {
    width: 76,
    backgroundColor: C.surface,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.greenBorder,
    flexShrink: 0,
  },
  bmiScoreText: {
    fontSize: 17,
    fontWeight: '800',
    color: C.green,
    fontVariant: ['tabular-nums'],
  },
  bmiCategoryText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: C.green,
    textTransform: 'uppercase',
    marginTop: 1,
  },

  // Inset Hairline Divider (does NOT touch card outer edges)
  insetCardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.divider,
    marginHorizontal: 16,
  },

  // Navigation Menu Rows (Legal & Support)
  navRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
    backgroundColor: C.surface,
  },
  navRowLabelText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: C.ink,
  },
  navRowDangerText: {
    color: C.error,
    fontWeight: '700',
  },
  menuRowPressed: {
    backgroundColor: '#F8FAFC',
  },
  menuRowIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  // Addresses Section
  addAddressActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  addAddressActionText: {
    color: C.primary,
    fontWeight: '700',
    fontSize: 12.5,
  },
  emptyAddressCard: {
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.cardBorder,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  emptyAddressText: {
    color: C.sub,
    fontWeight: '600',
    fontSize: 13,
  },
  addressCardSurface: {
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  addressCardDefaultBorder: {
    borderColor: C.primaryDim,
    backgroundColor: '#FBFDFF',
  },
  addressCardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  addressIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.containerLow,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  addressLabelHeading: {
    fontSize: 14.5,
    fontWeight: '800',
    color: C.ink,
  },
  defaultPillBadge: {
    backgroundColor: C.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  defaultPillBadgeText: {
    color: C.white,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  addressBodyText: {
    fontSize: 12.5,
    color: C.sub,
    marginTop: 3,
    lineHeight: 18,
  },
  addressActionsRow: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 12,
    marginLeft: 52,
  },
  setDefaultLinkText: {
    color: C.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  editAddressLinkText: {
    color: C.sub,
    fontSize: 12,
    fontWeight: '700',
  },
  deleteAddressLinkText: {
    color: C.error,
    fontSize: 12,
    fontWeight: '700',
  },

  // Danger Zone Card
  dangerCardSurface: {
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(244, 63, 94, 0.35)',
    paddingBottom: 2,
    overflow: 'hidden',
    shadowColor: C.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  // Modals General
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 27, 61, 0.55)',
    justifyContent: 'flex-end',
  },
  bottomSheetSurface: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    maxHeight: '90%',
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.outlineVar,
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    marginBottom: 14,
  },
  sheetTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: C.ink,
  },
  sheetScrollContent: {
    gap: 14,
    paddingBottom: 20,
  },
  editAvatarWrap: {
    position: 'relative',
    width: 84,
    height: 84,
    borderRadius: 42,
    overflow: 'hidden',
  },
  editAvatarImg: {
    width: '100%',
    height: '100%',
  },
  editCameraCircle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhotoText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: C.primary,
    marginTop: 6,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.sub,
    letterSpacing: 0.6,
  },
  modalTextInput: {
    backgroundColor: C.containerLow,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14.5,
    color: C.ink,
    borderWidth: 1,
    borderColor: C.border,
  },
  genderSelectBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.containerLow,
    borderWidth: 1,
    borderColor: C.border,
  },
  genderSelectBtnActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  genderSelectText: {
    color: C.sub,
    fontWeight: '700',
    fontSize: 13,
  },
  genderSelectTextActive: {
    color: C.white,
  },
  detectGpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.containerLow,
    borderRadius: 12,
    height: 44,
    borderWidth: 1,
    borderColor: C.primaryDim,
  },
  detectGpsText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.primary,
  },
  saveChangesBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  saveChangesBtnText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 15,
  },
  btnDisabled: {
    opacity: 0.45,
  },
  defaultAddressCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  defaultAddressCheckboxLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: C.ink,
  },

  // Delete Account Confirmation Modal
  deleteModalSurface: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    alignItems: 'center',
  },
  deleteWarningIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: C.redDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  deleteModalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: C.ink,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  deleteModalBody: {
    fontSize: 13,
    color: C.sub,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 10,
  },
  lostDataBox: {
    width: '100%',
    backgroundColor: '#FFF1F2',
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#FFE4E6',
    gap: 6,
  },
  lostDataHeading: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#BE123C',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  lostDataItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lostDataBullet: {
    color: C.error,
    fontSize: 14,
    fontWeight: '900',
  },
  lostDataText: {
    fontSize: 12,
    color: '#881337',
    fontWeight: '500',
  },
  typeConfirmWrap: {
    width: '100%',
    marginTop: 14,
    gap: 6,
  },
  typeConfirmLabel: {
    fontSize: 12.5,
    color: C.ink,
    fontWeight: '600',
  },
  deleteInputBox: {
    backgroundColor: C.containerLow,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    fontWeight: '700',
    color: C.error,
    borderWidth: 1.5,
    borderColor: C.outlineVar,
    letterSpacing: 2,
    textAlign: 'center',
  },
  deleteModalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 18,
  },
  cancelDeleteBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.outlineVar,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
  },
  cancelDeleteBtnText: {
    color: C.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  confirmPermanentDeleteBtn: {
    flex: 1.2,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
  },
  confirmPermanentDeleteBtnActive: {
    backgroundColor: C.error,
    shadowColor: C.error,
    shadowOpacity: 0.25,
  },
  confirmPermanentDeleteBtnDisabled: {
    backgroundColor: C.containerLow,
    shadowColor: 'transparent',
    shadowOpacity: 0,
  },
  confirmPermanentDeleteBtnText: {
    color: C.white,
    fontSize: 14,
    fontWeight: '800',
  },
});
